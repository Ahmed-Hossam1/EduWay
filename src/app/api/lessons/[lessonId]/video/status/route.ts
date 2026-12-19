import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/supabase/requireUser";
import { YouTubeIntegrationError } from "@/lib/youtube/client";
import { getYouTubeVideoState } from "@/lib/youtube/videos";
import { finishYouTubeVideo } from "@/features/course-builder/server/youtubeVideos";

type Params = {
    params: Promise<{ lessonId: string }>;
};

/**
 * GET /api/lessons/:lessonId/video/status → { status: "processing" | "ready" | "failed" }
 * The Curriculum page asks this every few seconds while a video is "processing" (YouTube has no webhook for it).
 * Still processing in our database → we ask YouTube; it finished → we save it ("ready" + its length, or "failed").
 */
export async function GET(_request: Request, { params }: Params) {
    try {
        const { lessonId } = await params;
        if (!z.uuid().safeParse(lessonId).success) {
            return NextResponse.json({ message: "A valid lessonId is required" }, { status: 400 });
        }

        const auth = await requireUser();
        if (!auth.ok) return auth.response;
        const { supabase } = auth;

        // RLS: only the teacher of the lesson can read its video
        const { data: video, error } = await supabase
            .from("lesson_videos")
            .select("youtube_video_id, status")
            .eq("lesson_id", lessonId)
            .maybeSingle();

        if (error) throw error;
        if (!video) return NextResponse.json({ message: "This lesson has no video" }, { status: 404 });
        if (video.status !== "processing") return NextResponse.json({ status: video.status }, { status: 200 });

        // still processing → ask YouTube (never the browser)
        const state = await getYouTubeVideoState(video.youtube_video_id);
        if (state.status === "processing") return NextResponse.json({ status: "processing" }, { status: 200 });

        // only the server may make a video "ready" / "failed"
        await finishYouTubeVideo(video.youtube_video_id, state.status, state.duration);
        return NextResponse.json({ status: state.status }, { status: 200 });
    } catch (error) {
        if (error instanceof YouTubeIntegrationError) {
            // can't ask YouTube now → keep "processing", the page asks again later
            console.error("Check lesson video: YouTube channel not ready:", error.reason);
            return NextResponse.json({ status: "processing" }, { status: 200 });
        }
        console.error("Check lesson video status error:", error);
        return NextResponse.json({ message: "Couldn't check the video" }, { status: 500 });
    }
}

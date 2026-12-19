import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/supabase/requireUser";
import { YouTubeIntegrationError } from "@/lib/youtube/client";
import { getYouTubeVideoState } from "@/lib/youtube/videos";
import { finishYouTubeVideo } from "@/features/course-builder/server/youtubeVideos";

type Params = {
    params: Promise<{ courseId: string }>;
};

/**
 * GET /api/courses/:courseId/preview-video/status → { status: "processing" | "ready" | "failed" }
 * The Details tab asks this every few seconds while the preview is "processing" (YouTube has no webhook for it).
 * Still processing in our database → we ask YouTube; it finished → we save it ("ready" or "failed").
 */
export async function GET(_request: Request, { params }: Params) {
    try {
        const { courseId } = await params;
        if (!z.uuid().safeParse(courseId).success) {
            return NextResponse.json({ message: "A valid courseId is required" }, { status: 400 });
        }

        const auth = await requireUser();
        if (!auth.ok) return auth.response;
        const { supabase, user } = auth;

        // only the teacher of the course
        const { data: course, error } = await supabase
            .from("courses")
            .select("preview_video_youtube_id, preview_video_status")
            .eq("id", courseId)
            .eq("instructor_id", user.id)
            .maybeSingle();

        if (error) throw error;
        if (!course?.preview_video_youtube_id) {
            return NextResponse.json({ message: "This course has no preview video" }, { status: 404 });
        }
        if (course.preview_video_status !== "processing") {
            return NextResponse.json({ status: course.preview_video_status }, { status: 200 });
        }

        // still processing → ask YouTube (never the browser)
        const state = await getYouTubeVideoState(course.preview_video_youtube_id);
        if (state.status === "processing") return NextResponse.json({ status: "processing" }, { status: 200 });

        // only the server may make a video "ready" / "failed"
        await finishYouTubeVideo(course.preview_video_youtube_id, state.status, state.duration);
        return NextResponse.json({ status: state.status }, { status: 200 });
    } catch (error) {
        if (error instanceof YouTubeIntegrationError) {
            // can't ask YouTube now → keep "processing", the page asks again later
            console.error("Check preview video: YouTube channel not ready:", error.reason);
            return NextResponse.json({ status: "processing" }, { status: 200 });
        }
        console.error("Check preview video status error:", error);
        return NextResponse.json({ message: "Couldn't check the video" }, { status: 500 });
    }
}

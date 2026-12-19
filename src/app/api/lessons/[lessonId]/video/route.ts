import { NextResponse } from "next/server";
import { z } from "zod";
import { deleteCloudinaryImages } from "@/lib/cloudinary/cloudinary";
import { requireUser } from "@/lib/supabase/requireUser";
import { YouTubeIntegrationError } from "@/lib/youtube/client";
import { isYouTubeVideoId } from "@/lib/youtube/urls";
import { deleteYouTubeVideos, isOurVideoFor } from "@/lib/youtube/videos";
import { attachLessonVideo } from "@/features/course-builder/server/youtubeVideos";

type Params = {
    params: Promise<{ lessonId: string }>;
};

// attach_lesson_video() / remove_lesson_video() errors → status + what the teacher reads
const VIDEO_ERRORS: Record<string, { status: number; message: string }> = {
    NOT_APPROVED_TEACHER: { status: 403, message: "Only approved teachers can manage videos" },
    NOT_FOUND: { status: 404, message: "Lesson not found" },
    INVALID_VIDEO: { status: 400, message: "This video can't be used" },
};

// The YouTube channel is not connected / its permission was removed → the teacher can't fix it, an admin can
const CHANNEL_NOT_READY = {
    message: "Videos can't be saved right now: the platform YouTube channel needs to be connected again.",
};

// The id YouTube gave back after the upload (the browser sends it)
const saveVideoSchema = z.object({
    videoId: z.string().refine(isYouTubeVideoId, "Invalid YouTube video id"),
});

/**
 * PUT /api/lessons/:lessonId/video  { videoId } → the video was uploaded to YouTube: save it for the lesson
 * → { status: "processing" }   YouTube is still processing it (GET /video/status makes it "ready")
 * We NEVER trust the id from the browser: the server asks YouTube if the video is ours and made for THIS lesson.
 */
export async function PUT(request: Request, { params }: Params) {
    try {
        const { lessonId } = await params;
        if (!z.uuid().safeParse(lessonId).success) {
            return NextResponse.json({ message: "A valid lessonId is required" }, { status: 400 });
        }

        const body = await request.json();
        const result = saveVideoSchema.safeParse(body);
        if (!result.success) {
            return NextResponse.json({ message: "The uploaded video id is missing" }, { status: 400 });
        }
        const { videoId } = result.data;

        const auth = await requireUser();
        if (!auth.ok) return auth.response;
        const { supabase, user } = auth;

        // 1- a lesson of HIS course? (before asking YouTube: no YouTube calls for other people's lessons)
        const { data: isMine, error: lessonError } = await supabase.rpc("is_my_lesson", { p_lesson_id: lessonId });
        if (lessonError) throw lessonError;
        if (!isMine) return NextResponse.json({ message: "Lesson not found" }, { status: 404 });

        // 2- YouTube: is this video on OUR channel, with THIS lesson's tag (written when the upload started)?
        const isOurs = await isOurVideoFor(videoId, { kind: "lesson", lessonId });
        if (!isOurs) {
            return NextResponse.json({ message: "This video was not uploaded for this lesson" }, { status: 400 });
        }

        // 3- save it as "processing" (server only, the database checks the teacher + the lesson again)
        let oldVideoId: string | null;
        try {
            oldVideoId = await attachLessonVideo(user.id, lessonId, videoId);
        } catch (error) {
            const known = error instanceof Error ? VIDEO_ERRORS[error.message] : undefined;
            if (known) return NextResponse.json({ message: known.message }, { status: known.status });
            throw error;
        }

        // 4- it replaced another video → delete the old one from the channel (the new one is saved already)
        if (oldVideoId) await deleteYouTubeVideos([oldVideoId]).catch(logChannelError);

        return NextResponse.json({ message: "Video uploaded", status: "processing" }, { status: 200 });
    } catch (error) {
        if (error instanceof YouTubeIntegrationError) {
            console.error("Save lesson video: YouTube channel not ready:", error.reason);
            return NextResponse.json(CHANNEL_NOT_READY, { status: 503 });
        }
        console.error("Save lesson video error:", error);
        return NextResponse.json({ message: "Failed to save the video" }, { status: 500 });
    }
}

// DELETE /api/lessons/:lessonId/video → removes the video of the lesson + its poster (database, YouTube, Cloudinary)
export async function DELETE(_request: Request, { params }: Params) {
    try {
        const { lessonId } = await params;
        if (!z.uuid().safeParse(lessonId).success) {
            return NextResponse.json({ message: "A valid lessonId is required" }, { status: 400 });
        }

        const auth = await requireUser();
        if (!auth.ok) return auth.response;
        const { supabase } = auth;

        // → { videoId, posterPublicId } (both null when there was no video)
        const { data, error } = await supabase.rpc("remove_lesson_video", { p_lesson_id: lessonId });

        if (error) {
            const known = VIDEO_ERRORS[error.message];
            if (known) return NextResponse.json({ message: known.message }, { status: known.status });
            throw error;
        }

        // the database row is gone → a failed delete on YouTube / Cloudinary is only logged
        const removed = data as { videoId: string | null; posterPublicId: string | null };
        if (removed.videoId) await deleteYouTubeVideos([removed.videoId]).catch(logChannelError);
        if (removed.posterPublicId) await deleteCloudinaryImages([removed.posterPublicId]);

        return NextResponse.json({ message: "Video removed" }, { status: 200 });
    } catch (error) {
        console.error("Remove lesson video error:", error);
        return NextResponse.json({ message: "Failed to remove the video" }, { status: 500 });
    }
}

// the channel is not connected → the video stays on YouTube (an admin can delete it there), the lesson is fine
function logChannelError(error: unknown) {
    console.error("Couldn't reach YouTube to delete the video:", error instanceof Error ? error.message : error);
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/supabase/requireUser";
import { YouTubeIntegrationError } from "@/lib/youtube/client";
import { isYouTubeVideoId } from "@/lib/youtube/urls";
import { deleteYouTubeVideos, isOurVideoFor } from "@/lib/youtube/videos";
import { attachCoursePreviewVideo } from "@/features/course-builder/server/youtubeVideos";

// attach_course_preview_video() / remove_course_preview_video() errors → status + what the teacher reads
const PREVIEW_ERRORS: Record<string, { status: number; message: string }> = {
    NOT_APPROVED_TEACHER: { status: 403, message: "Only approved teachers can manage videos" },
    NOT_FOUND: { status: 404, message: "Course not found" },
    INVALID_VIDEO: { status: 400, message: "This video can't be used" },
};

// The id YouTube gave back after the upload (the browser sends it)
const savePreviewSchema = z.object({
    videoId: z.string().refine(isYouTubeVideoId, "Invalid YouTube video id"),
});

/**
 * PUT /api/courses/:courseId/preview-video  { videoId } → the preview was uploaded to YouTube: save it for the course
 * → { status: "processing" }   (GET /preview-video/status makes it "ready")
 * We NEVER trust the id from the browser: the server asks YouTube if the video is ours and made for THIS course.
 */
export async function PUT(request: Request, { params }: RouteContext<"/api/courses/[courseId]/preview-video">) {
    try {
        const { courseId } = await params;
        if (!z.uuid().safeParse(courseId).success) {
            return NextResponse.json({ message: "A valid courseId is required" }, { status: 400 });
        }

        const body = await request.json();
        const result = savePreviewSchema.safeParse(body);
        if (!result.success) {
            return NextResponse.json({ message: "The uploaded video id is missing" }, { status: 400 });
        }
        const { videoId } = result.data;

        const auth = await requireUser();
        if (!auth.ok) return auth.response;
        const { supabase, user } = auth;

        // 1- HIS course? (before asking YouTube)
        const { data: course, error } = await supabase
            .from("courses")
            .select("id")
            .eq("id", courseId)
            .eq("instructor_id", user.id)
            .maybeSingle();
        if (error) throw error;
        if (!course) return NextResponse.json({ message: "Course not found" }, { status: 404 });

        // 2- YouTube: on OUR channel, with THIS course's tag?
        const isOurs = await isOurVideoFor(videoId, { kind: "course", courseId });
        if (!isOurs) {
            return NextResponse.json({ message: "This video was not uploaded for this course" }, { status: 400 });
        }

        // 3- save it as "processing" (server only, the database checks the teacher + the course again)
        let oldVideoId: string | null;
        try {
            oldVideoId = await attachCoursePreviewVideo(user.id, courseId, videoId);
        } catch (error) {
            const known = error instanceof Error ? PREVIEW_ERRORS[error.message] : undefined;
            if (known) return NextResponse.json({ message: known.message }, { status: known.status });
            throw error;
        }

        // 4- it replaced another preview → delete the old one from the channel
        if (oldVideoId) await deleteYouTubeVideos([oldVideoId]).catch(logChannelError);

        return NextResponse.json({ message: "Preview uploaded", status: "processing" }, { status: 200 });
    } catch (error) {
        if (error instanceof YouTubeIntegrationError) {
            console.error("Save preview video: YouTube channel not ready:", error.reason);
            return NextResponse.json(
                {
                    message:
                        "Videos can't be saved right now: the platform YouTube channel needs to be connected again.",
                },
                { status: 503 },
            );
        }
        console.error("Save preview video error:", error);
        return NextResponse.json({ message: "Failed to save the preview video" }, { status: 500 });
    }
}

// DELETE /api/courses/:courseId/preview-video → removes the preview video (database + YouTube)
export async function DELETE(_request: Request, { params }: RouteContext<"/api/courses/[courseId]/preview-video">) {
    try {
        const { courseId } = await params;
        if (!z.uuid().safeParse(courseId).success) {
            return NextResponse.json({ message: "A valid courseId is required" }, { status: 400 });
        }

        const auth = await requireUser();
        if (!auth.ok) return auth.response;
        const { supabase } = auth;

        // → the removed YouTube id, or null (there was no preview)
        const { data: removedVideoId, error } = await supabase.rpc("remove_course_preview_video", {
            p_course_id: courseId,
        });

        if (error) {
            const known = PREVIEW_ERRORS[error.message];
            if (known) return NextResponse.json({ message: known.message }, { status: known.status });
            throw error;
        }

        if (removedVideoId) await deleteYouTubeVideos([removedVideoId as string]).catch(logChannelError);

        return NextResponse.json({ message: "Preview removed" }, { status: 200 });
    } catch (error) {
        console.error("Remove preview video error:", error);
        return NextResponse.json({ message: "Failed to remove the preview video" }, { status: 500 });
    }
}

// the channel is not connected → the video stays on YouTube (an admin can delete it there), the course is fine
function logChannelError(error: unknown) {
    console.error("Couldn't reach YouTube to delete the video:", error instanceof Error ? error.message : error);
}

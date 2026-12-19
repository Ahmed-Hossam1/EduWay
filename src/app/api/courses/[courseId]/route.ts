import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { deleteCloudinaryImages } from "@/lib/cloudinary/cloudinary";
import { deleteYouTubeVideos } from "@/lib/youtube/videos";
import { checkCourseAccess } from "@/features/teacher-courses/server/checkCourseAccess";

type Params = {
    params: Promise<{ courseId: string }>;
};

// DELETE /api/courses/:courseId → deletes a DRAFT course of the logged-in teacher
// A course with students is never deleted (published, or unpublished after people bought it).
export async function DELETE(_request: Request, { params }: Params) {
    try {
        const { courseId } = await params;

        // clear messages: 400 / 401 / 403 / 404
        const access = await checkCourseAccess(courseId, "course:delete");
        if (!access.ok) return access.response;

        if (access.course.status !== "draft") {
            return NextResponse.json({ message: "Only draft courses can be deleted" }, { status: 409 });
        }

        const supabase = await createSupabaseServerClient();

        // the videos + posters of all its lessons (read them BEFORE the delete)
        const { data: videos } = await supabase
            .from("lesson_videos")
            .select("youtube_video_id, poster_public_id, lessons!inner(sections!inner(course_id))")
            .eq("lessons.sections.course_id", courseId);

        // RLS: a teacher can delete only HIS draft courses that nobody enrolled in / bought
        const { data: deleted, error } = await supabase
            .from("courses")
            .delete()
            .eq("id", courseId)
            .eq("status", "draft")
            .select("id, thumbnail_public_id, preview_video_youtube_id");

        if (error) throw error;

        // nothing deleted → students own this course (it was published before)
        if (deleted.length === 0) {
            return NextResponse.json(
                { message: "Students own this course, so it can't be deleted. Keep it unpublished." },
                { status: 409 },
            );
        }

        // the lesson videos + the preview video on YouTube, the posters + the course image on Cloudinary
        // (null = nothing there → skipped)
        const course = deleted[0];
        const youtubeIds = (videos ?? []).map((video) => video.youtube_video_id);
        if (course.preview_video_youtube_id) youtubeIds.push(course.preview_video_youtube_id);
        await deleteYouTubeVideos(youtubeIds).catch(logYouTubeError);

        const imageIds = (videos ?? []).map((video) => video.poster_public_id).filter((posterId) => posterId !== null);
        if (course.thumbnail_public_id) imageIds.push(course.thumbnail_public_id);
        await deleteCloudinaryImages(imageIds);

        return NextResponse.json({ message: "Draft deleted" }, { status: 200 });
    } catch (error) {
        console.error("Delete draft course error:", error);
        return NextResponse.json({ message: "Something went wrong. Please try again." }, { status: 500 });
    }
}

// the channel is not connected → the videos stay on YouTube (an admin can delete them there), the delete is done
function logYouTubeError(error: unknown) {
    console.error("Couldn't reach YouTube to delete the videos:", error instanceof Error ? error.message : error);
}

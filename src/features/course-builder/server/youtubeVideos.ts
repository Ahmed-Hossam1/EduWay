import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { YouTubeVideoStatus } from "@/lib/youtube/types";

/**
 * Server only: save YouTube videos in the database, AFTER our server checked them on YouTube.
 * Admin client: these database functions can be called by the server only (service_role),
 * so a teacher can never save a video id himself, or mark his video as ready.
 * The functions still check that the user is an approved teacher who owns the lesson.
 */

/**
 * The video is on YouTube and it is ours (checked) → save it for the lesson as "processing".
 * → the OLD YouTube id when it replaced another video (to delete on YouTube), else null
 * Errors (error.message): NOT_FOUND (not his lesson / not an approved teacher), INVALID_VIDEO
 */
export const attachLessonVideo = async (userId: string, lessonId: string, videoId: string) => {
    const supabase = createSupabaseAdminClient();

    const { data, error } = await supabase.rpc("attach_lesson_video", {
        p_user_id: userId,
        p_lesson_id: lessonId,
        p_youtube_video_id: videoId,
    });

    if (error) throw error;
    return data as string | null;
};

/**
 * The same for the course preview video: save it for the course as "processing".
 * → the OLD YouTube id when it replaced another preview (to delete on YouTube), else null
 * Errors (error.message): NOT_FOUND (not his course / not an approved teacher), INVALID_VIDEO
 */
export const attachCoursePreviewVideo = async (userId: string, courseId: string, videoId: string) => {
    const supabase = createSupabaseAdminClient();

    const { data, error } = await supabase.rpc("attach_course_preview_video", {
        p_user_id: userId,
        p_course_id: courseId,
        p_youtube_video_id: videoId,
    });

    if (error) throw error;
    return data as string | null;
};

/**
 * YouTube finished processing the video → "ready" (+ its length) or "failed".
 * duration = what YouTube gives ("PT14M38S"); the database turns it into seconds.
 * → "lesson" / "course" / null (unknown id, e.g. the lesson was deleted meanwhile → nothing to do)
 */
export const finishYouTubeVideo = async (
    videoId: string,
    status: Exclude<YouTubeVideoStatus, "processing">,
    duration: string | null,
) => {
    const supabase = createSupabaseAdminClient();

    const { data, error } = await supabase.rpc("finish_youtube_video", {
        p_youtube_video_id: videoId,
        p_status: status,
        p_duration: duration,
    });

    if (error) throw error;
    return data as "lesson" | "course" | null;
};

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/supabase/requireUser";
import { deleteCloudinaryImages } from "@/lib/cloudinary/cloudinary";
import { deleteYouTubeVideos } from "@/lib/youtube/videos";
import { lessonSchema } from "@/features/course-builder/schemas/curriculumSchemas";

type Params = {
    params: Promise<{ lessonId: string }>;
};

// PATCH /api/lessons/:lessonId  { title, description, isPreview } → saves the lesson dialog
export async function PATCH(request: NextRequest, { params }: Params) {
    try {
        const { lessonId } = await params;
        if (!z.uuid().safeParse(lessonId).success) {
            return NextResponse.json({ message: "A valid lessonId is required" }, { status: 400 });
        }

        const body = await request.json();
        const result = lessonSchema.safeParse(body);
        if (!result.success) {
            return NextResponse.json(
                { message: "Invalid lesson data", errors: result.error.flatten().fieldErrors },
                { status: 400 },
            );
        }

        const auth = await requireUser();
        if (!auth.ok) return auth.response;
        const { supabase } = auth;

        // RLS: only a lesson of HIS course can change ("" description → null in the database)
        const { data: updated, error } = await supabase
            .from("lessons")
            .update({
                title: result.data.title,
                description: result.data.description || null,
                is_preview: result.data.isPreview,
            })
            .eq("id", lessonId)
            .select("id");

        if (error) throw error;
        if (updated.length === 0) return NextResponse.json({ message: "Lesson not found" }, { status: 404 });

        return NextResponse.json({ message: "Lesson saved" }, { status: 200 });
    } catch (error) {
        console.error("Update lesson error:", error);
        return NextResponse.json({ message: "Failed to save the lesson" }, { status: 500 });
    }
}

// DELETE /api/lessons/:lessonId → deletes the lesson + its video + its poster (the course numbers update by trigger)
export async function DELETE(_request: Request, { params }: Params) {
    try {
        const { lessonId } = await params;
        if (!z.uuid().safeParse(lessonId).success) {
            return NextResponse.json({ message: "A valid lessonId is required" }, { status: 400 });
        }

        const auth = await requireUser();
        if (!auth.ok) return auth.response;
        const { supabase } = auth;

        // 1- its video + poster (read them BEFORE the delete: the database row goes away with the lesson)
        const { data: videos } = await supabase
            .from("lesson_videos")
            .select("youtube_video_id, poster_public_id")
            .eq("lesson_id", lessonId);

        // 2- RLS: only a lesson of HIS course can be deleted
        const { data: deleted, error } = await supabase.from("lessons").delete().eq("id", lessonId).select("id");

        if (error) throw error;
        if (deleted.length === 0) return NextResponse.json({ message: "Lesson not found" }, { status: 404 });

        // 3- the video on YouTube + the poster on Cloudinary (a lesson without a poster → null → skipped)
        await deleteYouTubeVideos((videos ?? []).map((video) => video.youtube_video_id)).catch(logYouTubeError);
        await deleteCloudinaryImages(
            (videos ?? []).map((video) => video.poster_public_id).filter((posterId) => posterId !== null),
        );

        return NextResponse.json({ message: "Lesson deleted" }, { status: 200 });
    } catch (error) {
        console.error("Delete lesson error:", error);
        return NextResponse.json({ message: "Failed to delete the lesson" }, { status: 500 });
    }
}

// the channel is not connected → the videos stay on YouTube (an admin can delete them there), the delete is done
function logYouTubeError(error: unknown) {
    console.error("Couldn't reach YouTube to delete the videos:", error instanceof Error ? error.message : error);
}

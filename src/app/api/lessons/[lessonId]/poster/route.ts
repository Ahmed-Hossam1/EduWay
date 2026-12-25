import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/supabase/requireUser";
import { deleteImages, getImageFileError, uploadImage } from "@/lib/supabase/storage";

// set_lesson_poster() / remove_lesson_poster() errors → status + what the teacher reads
const POSTER_ERRORS: Record<string, { status: number; message: string }> = {
    NOT_APPROVED_TEACHER: { status: 403, message: "Only approved teachers can upload posters" },
    NOT_FOUND: { status: 404, message: "Lesson not found" },
    NO_VIDEO: { status: 400, message: "Upload the lesson video first" },
    INVALID_POSTER: { status: 400, message: "This picture can't be used" },
};

/**
 * PUT /api/lessons/:lessonId/poster  (form data: file) → uploads the picture + saves it as the poster
 * (the picture the student sees before the video plays). The lesson must have a video first.
 */
export async function PUT(request: Request, { params }: RouteContext<"/api/lessons/[lessonId]/poster">) {
    try {
        const { lessonId } = await params;
        if (!z.uuid().safeParse(lessonId).success) {
            return NextResponse.json({ message: "A valid lessonId is required" }, { status: 400 });
        }

        // 1- the picture (compressed by the browser, checked again here)
        const formData = await request.formData();
        const file = formData.get("file");
        if (!(file instanceof File)) {
            return NextResponse.json({ message: "Choose an image to upload" }, { status: 400 });
        }
        const fileError = getImageFileError(file);
        if (fileError) return NextResponse.json({ message: fileError }, { status: 400 });

        const auth = await requireUser();
        if (!auth.ok) return auth.response;
        const { supabase, user } = auth;

        // 2- upload it to HIS folder
        const { path, url: posterUrl } = await uploadImage(supabase, user.id, "posters", file);

        // 3- the database saves it (and checks it is a lesson of HIS course, with a video)
        const { data: oldPath, error } = await supabase.rpc("set_lesson_poster", {
            p_lesson_id: lessonId,
            p_poster_url: posterUrl,
            p_poster_public_id: path, // the place of the file in the bucket
        });

        if (error) {
            await deleteImages(supabase, [path]); // not saved → don't leave the uploaded file alone
            const known = POSTER_ERRORS[error.message];
            if (known) return NextResponse.json({ message: known.message }, { status: known.status });
            throw error;
        }

        // 4- it replaced another poster → delete the old file
        await deleteImages(supabase, [oldPath as string | null]);

        return NextResponse.json({ message: "Poster saved", posterUrl }, { status: 200 });
    } catch (error) {
        console.error("Save lesson poster error:", error);
        return NextResponse.json({ message: "Failed to save the poster" }, { status: 500 });
    }
}

// DELETE /api/lessons/:lessonId/poster → removes the poster (database + storage), the video stays
export async function DELETE(_request: Request, { params }: RouteContext<"/api/lessons/[lessonId]/poster">) {
    try {
        const { lessonId } = await params;
        if (!z.uuid().safeParse(lessonId).success) {
            return NextResponse.json({ message: "A valid lessonId is required" }, { status: 400 });
        }

        const auth = await requireUser();
        if (!auth.ok) return auth.response;
        const { supabase } = auth;

        // → the path of the removed poster, or null (there was no poster)
        const { data: removedPath, error } = await supabase.rpc("remove_lesson_poster", {
            p_lesson_id: lessonId,
        });

        if (error) {
            const known = POSTER_ERRORS[error.message];
            if (known) return NextResponse.json({ message: known.message }, { status: known.status });
            throw error;
        }

        await deleteImages(supabase, [removedPath as string | null]);

        return NextResponse.json({ message: "Poster removed" }, { status: 200 });
    } catch (error) {
        console.error("Remove lesson poster error:", error);
        return NextResponse.json({ message: "Failed to remove the poster" }, { status: 500 });
    }
}

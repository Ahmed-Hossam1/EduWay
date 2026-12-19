import { NextResponse } from "next/server";
import { z } from "zod";
import { APP_URL } from "@/constants/api";
import { requireUser } from "@/lib/supabase/requireUser";
import { YouTubeIntegrationError } from "@/lib/youtube/client";
import { createResumableUploadSession } from "@/lib/youtube/upload";
import { videoUploadSessionSchema } from "@/features/course-builder/schemas/videoUploadSchema";

type Params = {
    params: Promise<{ lessonId: string }>;
};

/**
 * POST /api/lessons/:lessonId/video/upload-session  { fileName, fileSize, mimeType } → { uploadUrl }
 * Opens a resumable upload on the platform YouTube channel for THIS lesson (Unlisted + the lesson tag).
 * The browser then sends the file pieces to uploadUrl directly, and PUT /video { videoId } at the end.
 */
export async function POST(request: Request, { params }: Params) {
    try {
        const { lessonId } = await params;
        if (!z.uuid().safeParse(lessonId).success) {
            return NextResponse.json({ message: "A valid lessonId is required" }, { status: 400 });
        }

        const body = await request.json();
        const result = videoUploadSessionSchema.safeParse(body);
        if (!result.success) {
            const message = result.error.issues[0]?.message ?? "Invalid video file";
            return NextResponse.json({ message }, { status: 400 });
        }
        const { fileSize, mimeType } = result.data;

        const auth = await requireUser();
        if (!auth.ok) return auth.response;
        const { supabase } = auth;

        // 1- a lesson of HIS course? (the database checks lesson → section → course → instructor)
        const { data: isMine, error: lessonError } = await supabase.rpc("is_my_lesson", { p_lesson_id: lessonId });
        if (lessonError) throw lessonError;
        if (!isMine) return NextResponse.json({ message: "Lesson not found" }, { status: 404 });

        // 2- the video title on YouTube = the lesson title (from our database, never from the browser)
        const { data: lesson, error } = await supabase.from("lessons").select("title").eq("id", lessonId).single();
        if (error) throw error;

        // 3- open the upload on YouTube; Origin = the site that will send the file (the browser's site)
        const uploadUrl = await createResumableUploadSession({
            owner: { kind: "lesson", lessonId },
            title: lesson.title,
            fileSize,
            mimeType,
            origin: request.headers.get("origin") ?? APP_URL,
        });

        return NextResponse.json({ uploadUrl }, { status: 200 });
    } catch (error) {
        if (error instanceof YouTubeIntegrationError) {
            console.error("Upload session: YouTube channel not ready:", error.reason);
            return NextResponse.json(
                {
                    message:
                        "Uploads are not available right now: the platform YouTube channel needs to be connected again.",
                },
                { status: 503 },
            );
        }
        console.error("Upload session error:", error instanceof Error ? error.message : error);
        return NextResponse.json({ message: "Couldn't start the upload" }, { status: 500 });
    }
}

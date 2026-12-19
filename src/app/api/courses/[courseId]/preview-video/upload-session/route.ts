import { NextResponse } from "next/server";
import { z } from "zod";
import { APP_URL } from "@/constants/api";
import { requireUser } from "@/lib/supabase/requireUser";
import { YouTubeIntegrationError } from "@/lib/youtube/client";
import { createResumableUploadSession } from "@/lib/youtube/upload";
import { videoUploadSessionSchema } from "@/features/course-builder/schemas/videoUploadSchema";

type Params = {
    params: Promise<{ courseId: string }>;
};

/**
 * POST /api/courses/:courseId/preview-video/upload-session  { fileName, fileSize, mimeType } → { uploadUrl }
 * Opens a resumable upload on the platform YouTube channel for THIS course's preview (Unlisted + the course tag).
 * The browser then sends the file pieces to uploadUrl directly, and PUT /preview-video { videoId } at the end.
 */
export async function POST(request: Request, { params }: Params) {
    try {
        const { courseId } = await params;
        if (!z.uuid().safeParse(courseId).success) {
            return NextResponse.json({ message: "A valid courseId is required" }, { status: 400 });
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
        const { supabase, user } = auth;

        // 1- HIS course? (+ its title = the video title on YouTube, from our database)
        const { data: course, error } = await supabase
            .from("courses")
            .select("title")
            .eq("id", courseId)
            .eq("instructor_id", user.id)
            .maybeSingle();
        if (error) throw error;
        if (!course) return NextResponse.json({ message: "Course not found" }, { status: 404 });

        // 2- open the upload on YouTube; Origin = the site that will send the file
        const uploadUrl = await createResumableUploadSession({
            owner: { kind: "course", courseId },
            title: `${course.title} — Preview`,
            fileSize,
            mimeType,
            origin: request.headers.get("origin") ?? APP_URL,
        });

        return NextResponse.json({ uploadUrl }, { status: 200 });
    } catch (error) {
        if (error instanceof YouTubeIntegrationError) {
            console.error("Preview upload session: YouTube channel not ready:", error.reason);
            return NextResponse.json(
                {
                    message:
                        "Uploads are not available right now: the platform YouTube channel needs to be connected again.",
                },
                { status: 503 },
            );
        }
        console.error("Preview upload session error:", error instanceof Error ? error.message : error);
        return NextResponse.json({ message: "Couldn't start the upload" }, { status: 500 });
    }
}

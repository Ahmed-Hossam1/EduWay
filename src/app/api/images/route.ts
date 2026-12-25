import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { FORM_IMAGE_FOLDERS } from "@/constants/images";
import { requireUser } from "@/lib/supabase/requireUser";
import { getImageFileError, uploadImage } from "@/lib/supabase/storage";

// The images that belong to a FORM: uploaded when the user saves the form, just before the form itself.
// (a lesson poster has its own route: it is uploaded + saved in one step)
const folderSchema = z.enum(FORM_IMAGE_FOLDERS);

/**
 * POST /api/images  (form data: folder + file) → { url }
 * Uploads an image to the user's own folder in Supabase Storage. The browser compressed it already
 * (compressImage), but the type + the size are checked again here and by the bucket.
 */
export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const folder = folderSchema.safeParse(formData.get("folder"));
        const file = formData.get("file");
        if (!folder.success || !(file instanceof File)) {
            return NextResponse.json({ message: "Choose an image to upload" }, { status: 400 });
        }

        const fileError = getImageFileError(file);
        if (fileError) return NextResponse.json({ message: fileError }, { status: 400 });

        const auth = await requireUser();
        if (!auth.ok) return auth.response;
        const { supabase, user } = auth;

        const { url } = await uploadImage(supabase, user.id, folder.data, file);

        return NextResponse.json({ url }, { status: 201 });
    } catch (error) {
        console.error("Upload image error:", error);
        return NextResponse.json({ message: "Failed to upload the image" }, { status: 500 });
    }
}

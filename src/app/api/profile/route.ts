import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/supabase/requireUser";
import { deleteImages, getImagePath } from "@/lib/supabase/storage";
import { isPickedImage } from "@/features/images/utils/isPickedImage";
import { teacherProfileSchema } from "@/features/teacher-profile/schemas/teacherProfileSchema";

// PATCH /api/profile  → update the logged-in teacher's profile
export async function PATCH(request: NextRequest) {
    try {
        // 1 – Validate body
        const body = await request.json();
        const result = teacherProfileSchema.safeParse(body);
        if (!result.success) {
            return NextResponse.json(
                { message: "Invalid profile data", errors: result.error.flatten().fieldErrors },
                { status: 400 },
            );
        }
        const values = result.data;

        // a temporary link ("blob:...") works only in the user's browser → never save it
        if (isPickedImage(values.avatarUrl)) {
            return NextResponse.json({ message: "The image was not uploaded. Please choose it again." }, { status: 400 });
        }

        // 2 – Auth
        const auth = await requireUser();
        if (!auth.ok) return auth.response;
        const { supabase } = auth;

        // 3 – The database saves everything in ONE step (all or nothing): name + photo, teacher details, certifications.
        //     It checks by itself that he is an approved teacher, and returns the OLD photo link.
        const { data: oldAvatarUrl, error } = await supabase.rpc("update_teacher_profile", { p_data: values });

        if (error) {
            if (error.message === "NOT_APPROVED_TEACHER") {
                return NextResponse.json(
                    { message: "Only approved teachers can update their instructor profile" },
                    { status: 403 },
                );
            }
            throw error;
        }

        // 4 – A new photo → delete the old one (a Google / GitHub photo is not ours → null → skipped)
        if (oldAvatarUrl !== values.avatarUrl) await deleteImages(supabase, [getImagePath(oldAvatarUrl)]);

        return NextResponse.json({ message: "Profile saved" }, { status: 200 });
    } catch (error) {
        console.error("Profile update error:", error);
        return NextResponse.json({ message: "Failed to update profile" }, { status: 500 });
    }
}

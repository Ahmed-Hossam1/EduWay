import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/supabase/requireUser";

// POST /api/cv  (form data: file) → { name, size }   (nothing is saved yet)
export async function POST(request: NextRequest) {
    try {
        const auth = await requireUser();
        if (!auth.ok) return auth.response;

        const formData = await request.formData();
        const file = formData.get("file");
        if (!(file instanceof File)) {
            return NextResponse.json({ message: "Choose a CV to upload" }, { status: 400 });
        }

        return NextResponse.json({ name: file.name, size: file.size });
    } catch (error) {
        console.error("Upload CV error:", error);
        return NextResponse.json({ message: "Failed to upload the CV" }, { status: 500 });
    }
}

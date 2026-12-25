import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { reviewSchema } from "@/features/admin-teachers/schemas/teacherApplicationsSchemas";
import { verifySameOriginRequest } from "@/lib/authorization/requireAdmin";
import { requireUser } from "@/lib/supabase/requireUser";

// PATCH /api/admin/teachers/:teacherId/review  { decision: "approve" } | { decision: "reject", reason }
// The admin decides about a teacher who is waiting for the review.
export async function PATCH(request: NextRequest, { params }: RouteContext<"/api/admin/teachers/[teacherId]/review">) {
    try {
        const csrfError = verifySameOriginRequest(request);
        if (csrfError) return csrfError;

        // 1- Validate
        const { teacherId } = await params;
        if (!z.uuid().safeParse(teacherId).success) {
            return NextResponse.json({ message: "Teacher not found" }, { status: 404 });
        }

        const body = await request.json();
        const result = reviewSchema.safeParse(body);
        if (!result.success) {
            return NextResponse.json({ message: result.error.issues[0].message }, { status: 400 });
        }
        const review = result.data;

        // 2- Logged in?
        const auth = await requireUser();
        if (!auth.ok) return auth.response;
        const { supabase } = auth;

        // 3- The database does everything in ONE step: the application + the teacher's status + his notification.
        //    It checks by itself that the user is an admin and that the teacher is still waiting.
        const { error } = await supabase.rpc("review_teacher_application", {
            p_teacher_id: teacherId,
            p_decision: review.decision,
            p_reason: review.decision === "reject" ? review.reason : null,
        });

        if (error) {
            if (error.message === "NOT_ADMIN") {
                return NextResponse.json({ message: "Only an admin can review teachers" }, { status: 403 });
            }
            if (error.message === "NOT_WAITING") {
                return NextResponse.json({ message: "This teacher was already reviewed" }, { status: 409 });
            }
            throw error;
        }

        return NextResponse.json(
            { message: review.decision === "approve" ? "Teacher approved" : "Teacher rejected" },
            { status: 200 },
        );
    } catch (error) {
        console.error("Review teacher error:", error);
        return NextResponse.json({ message: "Couldn't save your decision" }, { status: 500 });
    }
}

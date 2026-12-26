import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { TeacherApplication } from "../types";

/**
 * Server only: everything about one teacher who applied.
 * null = no teacher with this id (or he didn't send the onboarding yet) → the page shows 404.
 */
export async function getTeacherApplication(teacherId: string): Promise<TeacherApplication | null> {
    const supabase = await createSupabaseServerClient();

    const { data, error } = await supabase.rpc("get_teacher_application", { p_teacher_id: teacherId });

    if (error) throw error;

    return data as TeacherApplication | null;
}

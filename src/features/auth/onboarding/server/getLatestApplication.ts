import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { InstructorApplication } from "../types";

/**
 * Server only: the LAST application of this teacher (the newest one), or null if he never applied.
 * RLS lets a teacher read only his own applications.
 */
export const getLatestApplication = async (userId: string): Promise<InstructorApplication | null> => {
    const supabase = await createSupabaseServerClient();

    const { data, error } = await supabase
        .from("instructor_applications")
        .select("status, reason, submitted_at, reviewed_at")
        .eq("profile_id", userId)
        .order("submitted_at", { ascending: false })
        .limit(1)
        .maybeSingle(); // 0 rows → null (not an error)

    if (error) throw error;

    return data as InstructorApplication | null;
};

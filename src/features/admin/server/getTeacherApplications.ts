import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { TEACHER_APPLICATIONS_PAGE_SIZE, TeacherApplicationsQuery } from "../schemas/teacherApplicationsSchemas";
import { TeacherApplicationsResponse } from "../types";

/**
 * Server only: one page of the teachers in a tab (waiting / approved / rejected) + the count of every tab.
 * The database checks by itself that the user is an admin (NOT_ADMIN).
 */
export async function getTeacherApplications({
    status,
    page,
}: TeacherApplicationsQuery): Promise<TeacherApplicationsResponse> {
    const supabase = await createSupabaseServerClient();

    const { data, error } = await supabase.rpc("get_teacher_applications", {
        p_status: status,
        p_page: page,
        p_page_size: TEACHER_APPLICATIONS_PAGE_SIZE,
    });

    if (error) throw error;

    return data as TeacherApplicationsResponse;
}

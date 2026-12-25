import { Metadata } from "next";
import { TeacherApplicationsPage } from "@/features/admin-teachers/TeacherApplicationsPage";
import { teacherApplicationsQuerySchema } from "@/features/admin-teachers/schemas/teacherApplicationsSchemas";
import { getTeacherApplications } from "@/features/admin-teachers/server/getTeacherApplications";
import { requireAdminPage } from "@/lib/authorization/requireAdmin";
import { parseSearchParams } from "@/lib/utils";

export const metadata: Metadata = {
    title: "Teachers",
    robots: { index: false },
};

// /admin/teachers?status=rejected&page=2
export default async function AdminTeachers({ searchParams }: PageProps<"/admin/teachers">) {
    await requireAdminPage();
    const query = parseSearchParams(teacherApplicationsQuerySchema, await searchParams);

    // no await → the page shows right away, the list streams with its skeleton
    return <TeacherApplicationsPage applicationsPromise={getTeacherApplications(query)} query={query} />;
}

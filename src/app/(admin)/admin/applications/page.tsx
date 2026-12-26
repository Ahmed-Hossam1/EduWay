import { Metadata } from "next";
import { TeacherApplicationsPage } from "@/features/admin/TeacherApplicationsPage";
import { teacherApplicationsQuerySchema } from "@/features/admin/schemas/teacherApplicationsSchemas";
import { getTeacherApplications } from "@/features/admin/server/getTeacherApplications";
import { requireAdminPage } from "@/lib/authorization/requireAdmin";
import { parseSearchParams } from "@/lib/utils";

export const metadata: Metadata = {
    title: "Teacher applications",
    robots: { index: false },
};

// /admin/applications?status=rejected&page=2
export default async function AdminApplications({ searchParams }: PageProps<"/admin/applications">) {
    await requireAdminPage();
    const query = parseSearchParams(teacherApplicationsQuerySchema, await searchParams);

    // no await → the page shows right away, the list streams with its skeleton
    return <TeacherApplicationsPage applicationsPromise={getTeacherApplications(query)} query={query} />;
}

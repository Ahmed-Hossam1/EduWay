import { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { TeacherApplicationPage } from "@/features/admin-teachers/TeacherApplicationPage";
import { getTeacherApplication } from "@/features/admin-teachers/server/getTeacherApplication";
import { requireAdminPage } from "@/lib/authorization/requireAdmin";

export const metadata: Metadata = {
    title: "Review teacher",
    robots: { index: false },
};

// /admin/teachers/:teacherId → his full profile + Approve / Reject
export default async function AdminTeacher({ params }: PageProps<"/admin/teachers/[teacherId]">) {
    await requireAdminPage();

    const { teacherId } = await params;
    if (!z.uuid().safeParse(teacherId).success) notFound();

    const teacher = await getTeacherApplication(teacherId);
    if (!teacher) notFound();

    return <TeacherApplicationPage teacher={teacher} />;
}

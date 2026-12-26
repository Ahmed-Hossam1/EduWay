import { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { TeacherApplicationPage } from "@/features/admin/TeacherApplicationPage";
import { getTeacherApplication } from "@/features/admin/server/getTeacherApplication";
import { requireAdminPage } from "@/lib/authorization/requireAdmin";

export const metadata: Metadata = {
    title: "Review application",
    robots: { index: false },
};

// /admin/applications/:teacherId → his full profile + Approve / Reject
export default async function AdminApplication({ params }: PageProps<"/admin/applications/[teacherId]">) {
    await requireAdminPage();

    const { teacherId } = await params;
    if (!z.uuid().safeParse(teacherId).success) notFound();

    const teacher = await getTeacherApplication(teacherId);
    if (!teacher) notFound();

    return <TeacherApplicationPage teacher={teacher} />;
}

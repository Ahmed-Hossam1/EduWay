import { ReactNode } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { requireAdminPage } from "@/lib/authorization/requireAdmin";

export default async function AdminLayout({ children }: { children: ReactNode }) {
    await requireAdminPage();

    return (
        <>
            <Navbar />
            <main className="min-h-[calc(100vh-4rem)] bg-background">{children}</main>
        </>
    );
}

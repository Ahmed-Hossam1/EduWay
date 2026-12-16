import { Suspense } from "react";
import { Metadata } from "next";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { YouTubeConnectionCard } from "@/features/youtube/components/youtube-connection-card";
import { requireAdminPage } from "@/lib/authorization/requireAdmin";
import { getYouTubeConnection } from "@/lib/youtube/connection";

export const metadata: Metadata = {
    title: "Integrations | Admin Settings",
    robots: { index: false },
};

export const dynamic = "force-dynamic";

function YouTubeCardSkeleton() {
    return (
        <Card className="rounded-2xl">
            <CardHeader className="border-b">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Skeleton className="size-11 rounded-xl" />
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-36" />
                            <Skeleton className="h-3 w-56" />
                        </div>
                    </div>
                    <Skeleton className="h-5 w-24 rounded-full" />
                </div>
            </CardHeader>
            <CardContent>
                <Skeleton className="h-16 w-full rounded-xl" />
            </CardContent>
        </Card>
    );
}

export default async function AdminIntegrationsSettingsPage() {
    await requireAdminPage();
    const initialStatus = await getYouTubeConnection();

    return (
        <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
            <div className="space-y-1">
                <h1 className="text-2xl font-black tracking-tight">Integrations</h1>
                <p className="text-sm text-muted-foreground">
                    Manage platform-wide service connections for EduWay.
                </p>
            </div>

            <Suspense fallback={<YouTubeCardSkeleton />}>
                <YouTubeConnectionCard initialStatus={initialStatus} />
            </Suspense>
        </div>
    );
}

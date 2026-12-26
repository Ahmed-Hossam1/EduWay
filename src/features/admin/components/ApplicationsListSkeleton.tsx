import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ApplicationStatus } from "../schemas/teacherApplicationsSchemas";
import { ApplicationStatusTabs } from "./ApplicationStatusTabs";

// The tabs work right away, only the counts and the rows are loading
export function ApplicationsListSkeleton({ currentStatus }: { currentStatus: ApplicationStatus }) {
    return (
        <div className="space-y-4">
            <ApplicationStatusTabs currentStatus={currentStatus} />

            <Card className="gap-0 divide-y divide-border py-0">
                {[1, 2, 3].map((item) => (
                    <div key={item} className="flex items-center gap-4 px-4 py-3">
                        <Skeleton className="size-10 rounded-full" />
                        <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-40" />
                            <Skeleton className="h-3 w-56" />
                        </div>
                    </div>
                ))}
            </Card>
        </div>
    );
}

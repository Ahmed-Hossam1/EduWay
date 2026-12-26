import { Suspense } from "react";
import { ApplicationsList } from "./components/ApplicationsList";
import { ApplicationsListSkeleton } from "./components/ApplicationsListSkeleton";
import { TeacherApplicationsQuery } from "./schemas/teacherApplicationsSchemas";
import { TeacherApplicationsResponse } from "./types";

type TeacherApplicationsPageProps = {
    applicationsPromise: Promise<TeacherApplicationsResponse>;
    query: TeacherApplicationsQuery;
};

export function TeacherApplicationsPage({ applicationsPromise, query }: TeacherApplicationsPageProps) {
    return (
        <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
            <div className="space-y-1">
                <h1 className="text-2xl font-black tracking-tight">Teacher applications</h1>
                <p className="text-sm text-muted-foreground">
                    Review the people who want to teach on EduWay. Only approved teachers can create courses.
                </p>
            </div>

            {/* key → another tab or page shows the skeleton again */}
            <Suspense
                key={`${query.status}-${query.page}`}
                fallback={<ApplicationsListSkeleton currentStatus={query.status} />}
            >
                <ApplicationsList applicationsPromise={applicationsPromise} currentStatus={query.status} />
            </Suspense>
        </div>
    );
}

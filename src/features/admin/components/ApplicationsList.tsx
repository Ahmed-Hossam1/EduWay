import { use } from "react";
import Link from "next/link";
import { ChevronRight, UserCheck } from "lucide-react";
import { UrlPagination } from "@/components/shared/UrlPagination";
import { Card } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { UserAvatar } from "@/features/profile/components/UserAvatar";
import { getFullName } from "@/lib/format";
import { timeAgo } from "@/lib/utils";
import { ApplicationStatus, TEACHER_APPLICATIONS_PAGE_SIZE } from "../schemas/teacherApplicationsSchemas";
import { TeacherApplicationsResponse } from "../types";
import { ApplicationStatusTabs } from "./ApplicationStatusTabs";

type ApplicationsListProps = {
    applicationsPromise: Promise<TeacherApplicationsResponse>;
    currentStatus: ApplicationStatus;
};

// The tabs with their counts + the teachers of the open tab. A click on a teacher → his full profile
export function ApplicationsList({ applicationsPromise, currentStatus }: ApplicationsListProps) {
    const { teachers, totalCount, counts } = use(applicationsPromise);

    return (
        <div className="space-y-4">
            <ApplicationStatusTabs currentStatus={currentStatus} counts={counts} />

            {teachers.length === 0 ? (
                <Empty className="border border-dashed py-16">
                    <EmptyHeader>
                        <EmptyMedia variant="icon">
                            <UserCheck />
                        </EmptyMedia>
                        <EmptyTitle>
                            {currentStatus === "waiting" ? "No one is waiting" : `No ${currentStatus} teachers`}
                        </EmptyTitle>
                        <EmptyDescription>
                            {currentStatus === "waiting"
                                ? "New teacher applications show up here."
                                : "Teachers move here after you review them."}
                        </EmptyDescription>
                    </EmptyHeader>
                </Empty>
            ) : (
                <Card className="gap-0 py-0">
                    <ul className="divide-y divide-border">
                        {teachers.map((teacher) => {
                            // waiting → when he applied, the others → when they were reviewed
                            const date = currentStatus === "waiting" ? teacher.submittedAt : teacher.reviewedAt;

                            return (
                                <li key={teacher.id}>
                                    <Link
                                        href={`/admin/applications/${teacher.id}`}
                                        className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none"
                                    >
                                        <UserAvatar
                                            firstName={teacher.first_name}
                                            lastName={teacher.last_name}
                                            avatarUrl={teacher.avatar_url}
                                            size="lg"
                                        />
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-semibold">
                                                {getFullName(teacher.first_name, teacher.last_name, "No name")}
                                            </p>
                                            <p className="truncate text-xs text-muted-foreground">
                                                {[teacher.headline, teacher.categoryName].filter(Boolean).join(" · ")}
                                            </p>
                                        </div>
                                        {date && (
                                            <span className="shrink-0 text-xs text-muted-foreground">
                                                {timeAgo(date)}
                                            </span>
                                        )}
                                        <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </Card>
            )}

            <UrlPagination totalCount={totalCount} pageSize={TEACHER_APPLICATIONS_PAGE_SIZE} />
        </div>
    );
}

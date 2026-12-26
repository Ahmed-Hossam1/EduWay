import Link from "next/link";
import { Button } from "@/components/ui/button";
import { applicationStatusTabs } from "../data";
import { ApplicationStatus, DEFAULT_APPLICATION_STATUS } from "../schemas/teacherApplicationsSchemas";
import { ApplicationCounts } from "../types";

type ApplicationStatusTabsProps = {
    currentStatus: ApplicationStatus;
    counts?: ApplicationCounts; // missing while the list is loading
};

// Waiting (3) | Approved (12) | Rejected (1) → each one is a link (?status=...)
export function ApplicationStatusTabs({ currentStatus, counts }: ApplicationStatusTabsProps) {
    return (
        <nav aria-label="Filter by status" className="flex gap-1">
            {applicationStatusTabs.map((tab) => {
                const isActive = tab.value === currentStatus;
                // the default tab → a clean URL
                const href =
                    tab.value === DEFAULT_APPLICATION_STATUS
                        ? "/admin/applications"
                        : `/admin/applications?status=${tab.value}`;

                return (
                    <Button key={tab.value} variant={isActive ? "secondary" : "ghost"} asChild>
                        <Link href={href} aria-current={isActive ? "page" : undefined}>
                            {tab.label}
                            {counts && <span className="text-muted-foreground tabular-nums">{counts[tab.value]}</span>}
                        </Link>
                    </Button>
                );
            })}
        </nav>
    );
}

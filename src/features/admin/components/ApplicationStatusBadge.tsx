import { Badge } from "@/components/ui/badge";
import { InstructorApplication } from "@/features/auth/onboarding/types";
import { ApplicationStatus } from "../schemas/teacherApplicationsSchemas";

// "waiting" = the teacher's status, "pending" = the same moment on his application row
const STATUS_BADGES = {
    waiting: { label: "Waiting", variant: "outline" },
    pending: { label: "Waiting", variant: "outline" },
    approved: { label: "Approved", variant: "success" },
    rejected: { label: "Rejected", variant: "destructive" },
} as const;

export function ApplicationStatusBadge({ status }: { status: ApplicationStatus | InstructorApplication["status"] }) {
    const badge = STATUS_BADGES[status];
    return <Badge variant={badge.variant}>{badge.label}</Badge>;
}

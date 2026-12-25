import { InstructorApplication } from "@/features/auth/onboarding/types";
import { formatDate } from "@/lib/format";
import { ApplicationStatusBadge } from "./ApplicationStatusBadge";

// Every time he applied, with the old reasons → the admin sees if he fixed what was asked
export function ApplicationHistory({ applications }: { applications: InstructorApplication[] }) {
    if (applications.length === 0) return null;

    return (
        <section aria-labelledby="history-title">
            <h2 id="history-title" className="text-2xl font-bold tracking-tight">
                Applications
            </h2>
            <ol className="mt-4 divide-y divide-border rounded-xl border border-border">
                {applications.map((application) => (
                    <li key={application.submitted_at} className="space-y-1.5 p-4">
                        <div className="flex flex-wrap items-center gap-2">
                            <ApplicationStatusBadge status={application.status} />
                            <span className="text-xs text-muted-foreground">
                                Sent {formatDate(application.submitted_at)}
                                {application.reviewed_at && ` · Reviewed ${formatDate(application.reviewed_at)}`}
                            </span>
                        </div>
                        {application.reason && <p className="text-sm whitespace-pre-line">{application.reason}</p>}
                    </li>
                ))}
            </ol>
        </section>
    );
}

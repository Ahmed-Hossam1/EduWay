import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { InstructorAbout } from "@/features/instructor-details/components/InstructorAbout";
import { InstructorSocialLinks } from "@/features/instructor-details/components/InstructorSocialLinks";
import { getExperienceProfileLabel } from "@/features/instructors/data/experienceLevels";
import { getFullName } from "@/lib/format";
import { ApplicationHistory } from "./components/ApplicationHistory";
import { ApplicationStatusBadge } from "./components/ApplicationStatusBadge";
import { ReviewActions } from "./components/ReviewActions";
import { TeacherApplication } from "./types";

// Everything the teacher sent + Approve / Reject. The profile parts are the same as his public page.
export function TeacherApplicationPage({ teacher }: { teacher: TeacherApplication }) {
    const { profile } = teacher;
    const name = getFullName(teacher.first_name, teacher.last_name, "No name");

    // only what he filled
    const facts = [
        { label: "Email", value: teacher.email },
        { label: "Category", value: teacher.categoryName },
        {
            label: "Experience",
            value: profile?.experience_level && getExperienceProfileLabel(profile.experience_level),
        },
        { label: "University", value: profile?.university },
        { label: "Company", value: profile?.company },
    ].filter((fact) => fact.value);

    return (
        <div className="mx-auto max-w-3xl space-y-8 px-4 py-8 sm:px-6">
            <Link
                href="/admin/applications"
                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
            >
                <ArrowLeft className="size-4" />
                All applications
            </Link>

            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <Avatar className="size-20">
                    {teacher.avatar_url && <AvatarImage src={teacher.avatar_url} alt={name} />}
                    <AvatarFallback className="text-2xl">{name[0]}</AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h1 className="text-2xl font-black tracking-tight">{name}</h1>
                        <ApplicationStatusBadge status={teacher.status} />
                    </div>
                    {profile?.headline && <p className="text-sm text-muted-foreground">{profile.headline}</p>}
                </div>

                {teacher.status === "waiting" && <ReviewActions teacherId={teacher.id} teacherName={name} />}
            </div>

            <dl className="grid gap-4 rounded-xl border border-border p-4 sm:grid-cols-2">
                {facts.map((fact) => (
                    <div key={fact.label} className="min-w-0">
                        <dt className="text-xs text-muted-foreground">{fact.label}</dt>
                        <dd className="text-sm font-medium break-words">{fact.value}</dd>
                    </div>
                ))}
            </dl>

            {profile && <InstructorSocialLinks profile={profile} />}
            <InstructorAbout profile={profile} />
            <ApplicationHistory applications={teacher.applications} />
        </div>
    );
}

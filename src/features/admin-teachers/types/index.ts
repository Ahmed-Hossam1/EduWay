import { InstructorApplication } from "@/features/auth/onboarding/types";
import { InstructorCertification, InstructorProfile } from "@/features/instructor-details/types";
import { ProfileIdentity } from "@/features/profile/types";
import { ApplicationStatus } from "../schemas/teacherApplicationsSchemas";

// One row of the list
export type TeacherApplicationRow = ProfileIdentity &
    Pick<InstructorProfile, "headline"> & {
        categoryName: string | null;
        submittedAt: string | null; // his last application
        reviewedAt: string | null; // null = not reviewed yet
    };

// How many teachers are in each tab
export type ApplicationCounts = Record<ApplicationStatus, number>;

// What get_teacher_applications() returns (database function): one page of the list
export type TeacherApplicationsResponse = {
    teachers: TeacherApplicationRow[];
    totalCount: number;
    counts: ApplicationCounts;
};

// What get_teacher_application() returns (database function): everything the admin reads before he decides
export type TeacherApplication = ProfileIdentity & {
    status: ApplicationStatus;
    email: string | null;
    categoryName: string | null;
    profile: (InstructorProfile & { certifications: InstructorCertification[] }) | null;
    applications: InstructorApplication[]; // every time he applied, the newest first
};

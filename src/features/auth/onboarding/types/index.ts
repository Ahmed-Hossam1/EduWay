import { ComponentType } from "react";
import { Input } from "@/types";
import { InstructorCertification, InstructorProfile } from "@/features/instructor-details/types";
import { OnboardingFormValues } from "../schemas/onboardingSchema";

export interface OnboardingStep {
    stepNumber: number;
    title: string;
    subtitle: string;
    description?: string;
}

// What we saved the last time he sent the onboarding
export type SavedOnboardingAnswers = {
    instructor: InstructorProfile | null; // null = he never sent the onboarding
    certifications: Omit<InstructorCertification, "id">[];
};

// One row of instructor_applications: every time a teacher applied
export type InstructorApplication = {
    status: "pending" | "approved" | "rejected";
    reason: string | null; // why the admin rejected it (null when not rejected)
    submitted_at: string;
    reviewed_at: string | null;
};

// The text inputs of the teacher form (the skills, languages, photo... have their own components)
type TeacherTextField = keyof Pick<
    OnboardingFormValues,
    | "firstName"
    | "lastName"
    | "headline"
    | "bio"
    | "university"
    | "company"
    | "linkedinUrl"
    | "websiteUrl"
    | "githubUrl"
    | "twitterUrl"
>;

// One input of the teacher form = the app Input + an icon, a help line and its shape
export type TeacherFormField = Input<TeacherTextField> & {
    icon?: ComponentType<{ className?: string }>; // lucide or tabler
    helperText?: string;
    isMultiline?: boolean; // true → a Textarea
    isFullRow?: boolean; // true → takes the 2 columns
};

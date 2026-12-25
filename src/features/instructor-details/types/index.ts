import { InstructorExperience } from "@/features/instructors/data/experienceLevels";
import { ProfileIdentity } from "@/features/profile/types";

// instructor_certifications row
export interface InstructorCertification {
    id: string;
    name: string;
    issuer: string | null;
    year: number | null;
}

/**
 * THE teacher profile type = one row of instructor_profiles (the columns the app reads).
 * Every other shape is built from it (Pick / Omit). A new column → add it HERE once.
 */
export interface InstructorProfile {
    headline: string | null;
    bio: string | null;
    category_id: string | null;
    experience_level: InstructorExperience | null;
    skills: string[];
    teaching_languages: string[];
    university: string | null;
    company: string | null;
    linkedin_url: string | null;
    website_url: string | null;
    github_url: string | null;
    twitter_url: string | null;
}

// What visitors see of the profile, with its certifications
export type InstructorPublicProfile = Omit<InstructorProfile, "category_id" | "university" | "company"> & {
    certifications: InstructorCertification[];
};

// What the instructor page receives
export type Instructor = ProfileIdentity & {
    // null => the teacher has no profile yet, or is not approved (RLS hides it from visitors)
    profile: InstructorPublicProfile | null;
};

// Computed from the teacher's published courses
export interface InstructorStats {
    coursesCount: number;
    studentsCount: number;
    averageRating: number;
    ratingsCount: number;
}

import { SavedOnboardingAnswers } from "../types";

/**
 * The saved teacher answers (database) → the first values of the form.
 * Used by the onboarding ("Apply again") and by the teacher profile.
 *   null → "" / []        (an input can't show null)
 *   year 2024 → "2024"    (a number in the database, text in the form)
 *
 * @param saved instructor = null when he never sent the onboarding → everything starts empty
 */
export const getTeacherDefaults = ({ instructor, certifications }: SavedOnboardingAnswers) => ({
    headline: instructor?.headline ?? "",
    bio: instructor?.bio ?? "",
    // stays empty the first time → he must choose
    experienceLevel: instructor?.experience_level ?? undefined,
    skills: instructor?.skills ?? [],
    teachingLanguages: instructor?.teaching_languages ?? [],
    university: instructor?.university ?? "",
    company: instructor?.company ?? "",
    certifications: certifications.map((certification) => ({
        name: certification.name,
        issuer: certification.issuer ?? "",
        year: certification.year ? String(certification.year) : "",
    })),
    linkedinUrl: instructor?.linkedin_url ?? "",
    websiteUrl: instructor?.website_url ?? "",
    githubUrl: instructor?.github_url ?? "",
    twitterUrl: instructor?.twitter_url ?? "",
});

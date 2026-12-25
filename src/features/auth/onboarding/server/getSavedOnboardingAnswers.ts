import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { SavedOnboardingAnswers } from "../types";

/**
 * Server only: his old onboarding answers, so "Apply again" opens the form already filled
 * (he only fixes what the admin asked for, he doesn't type everything again).
 * RLS lets a teacher read his own instructor profile + certifications.
 */
export const getSavedOnboardingAnswers = async (userId: string): Promise<SavedOnboardingAnswers> => {
    const supabase = await createSupabaseServerClient();

    const { data: instructor, error: instructorError } = await supabase
        .from("instructor_profiles")
        .select(
            "headline, bio, category_id, experience_level, skills, teaching_languages, university, company, linkedin_url, website_url, github_url, twitter_url",
        )
        .eq("profile_id", userId)
        .maybeSingle();

    if (instructorError) throw instructorError;

    const { data: certifications, error: certificationsError } = await supabase
        .from("instructor_certifications")
        .select("name, issuer, year")
        .eq("profile_id", userId);

    if (certificationsError) throw certificationsError;

    return {
        instructor,
        certifications: certifications ?? [],
    };
};

import "server-only";
import { cache } from "react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSavedOnboardingAnswers } from "@/features/auth/onboarding/server/getSavedOnboardingAnswers";
import { TeacherFullProfile } from "../types";

/**
 * Server-only: the full profile of the logged-in teacher (null = not an approved teacher).
 * cache() → layout and page can both call it; the database is queried only once per request.
 */
export const getTeacherProfile = cache(async (): Promise<TeacherFullProfile | null> => {
    const supabase = await createSupabaseServerClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;

    const { data: profile, error } = await supabase
        .from("profiles")
        .select("id, first_name, last_name, avatar_url, role, status")
        .eq("id", user.id)
        .single();

    if (error || !profile) return null;
    if (profile.role !== "teacher" || profile.status !== "approved") return null;

    // an error here is thrown (never an empty form: saving it would erase the real answers)
    const saved = await getSavedOnboardingAnswers(user.id);

    return {
        id: profile.id,
        first_name: profile.first_name,
        last_name: profile.last_name,
        avatar_url: profile.avatar_url,
        ...saved,
    };
});

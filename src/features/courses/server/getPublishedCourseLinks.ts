import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Course } from "../types";

/**
 * Server only: the slug + last update of every published course.
 * Used by app/sitemap.ts (Google needs the links only, not the whole cards).
 */
export const getPublishedCourseLinks = async (): Promise<Pick<Course, "slug" | "updated_at">[]> => {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
        .from("courses")
        .select("slug, updated_at")
        .eq("status", "published")
        .order("published_at", { ascending: false });

    if (error) throw error;

    return data;
};

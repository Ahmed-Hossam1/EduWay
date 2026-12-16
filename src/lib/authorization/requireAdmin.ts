import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { redirect } from "next/navigation";
import { User } from "@supabase/supabase-js";
import { APP_URL } from "@/constants/api";
import { getAuthRedirectRoute } from "@/features/auth/shared/utils/getAuthRedirectRoute";
import { getProfileById } from "@/features/profile/server/getProfileById";
import { Profile, ProfileStatus, UserRole } from "@/features/profile/types";
import { getAuthUser } from "@/lib/supabase/getAuthUser";
import { requireUser } from "@/lib/supabase/requireUser";

type RequireAdminResult =
    | { ok: true; user: User; role: UserRole; status: ProfileStatus | null }
    | { ok: false; response: NextResponse };

/**
 * API route guard: verifies the caller is authenticated AND has `profiles.role === "admin"`.
 * Reuses `requireUser()` (Supabase SSR) and checks the `profiles` table directly.
 */
export async function requireAdmin(): Promise<RequireAdminResult> {
    const auth = await requireUser();
    if (!auth.ok) {
        return { ok: false, response: auth.response };
    }

    const { supabase, user } = auth;
    const { data: profile, error } = await supabase
        .from("profiles")
        .select("role, status")
        .eq("id", user.id)
        .maybeSingle();

    if (error) {
        console.error("Failed to verify admin role:", error.message);
        return {
            ok: false,
            response: NextResponse.json({ message: "Unable to verify permissions" }, { status: 500 }),
        };
    }

    if (!profile || profile.role !== "admin") {
        return {
            ok: false,
            response: NextResponse.json({ message: "Forbidden: Admin access required" }, { status: 403 }),
        };
    }

    return {
        ok: true,
        user,
        role: profile.role,
        status: profile.status ?? null,
    };
}

/**
 * Server Component / Layout guard for `/admin/*` pages.
 * Acts as defense-in-depth behind `src/proxy.ts`.
 */
export async function requireAdminPage(): Promise<{ user: User; profile: Profile }> {
    const user = await getAuthUser();
    const profile = await getProfileById(user.id);

    if (profile.role !== "admin") {
        redirect(getAuthRedirectRoute(profile.role, profile.status));
    }

    return { user, profile };
}

/**
 * Same-origin CSRF check for state-changing admin API routes (POST / DELETE).
 * Rejects cross-site browser requests and mismatched Origin/Referer headers.
 */
export function verifySameOriginRequest(request: NextRequest): NextResponse | null {
    const fetchSite = request.headers.get("sec-fetch-site");
    if (fetchSite === "cross-site") {
        return NextResponse.json({ message: "Cross-site requests are not allowed" }, { status: 403 });
    }

    const expectedOrigins = new Set<string>([request.nextUrl.origin]);
    try {
        expectedOrigins.add(new URL(APP_URL).origin);
    } catch {
        // Ignore invalid APP_URL fallback
    }

    const origin = request.headers.get("origin");
    if (origin) {
        if (!expectedOrigins.has(origin)) {
            return NextResponse.json({ message: "Invalid request origin" }, { status: 403 });
        }
        return null;
    }

    const referer = request.headers.get("referer");
    if (referer) {
        try {
            const refererOrigin = new URL(referer).origin;
            if (!expectedOrigins.has(refererOrigin)) {
                return NextResponse.json({ message: "Invalid request referer" }, { status: 403 });
            }
        } catch {
            return NextResponse.json({ message: "Invalid request referer" }, { status: 403 });
        }
    }

    return null;
}

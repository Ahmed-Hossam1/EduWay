import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/authorization/requireAdmin";
import {
    completeYouTubeOAuth,
    YouTubeIntegrationError,
} from "@/lib/youtube/client";
import { verifyOAuthTransaction, YOUTUBE_OAUTH_STATE_COOKIE } from "@/lib/youtube/oauthState";
import { YouTubeOAuthErrorReason } from "@/lib/youtube/types";

function clearOAuthStateCookie(response: NextResponse): NextResponse {
    response.cookies.set(YOUTUBE_OAUTH_STATE_COOKIE, "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 0,
    });
    return response;
}

function redirectToIntegrations(
    request: NextRequest,
    params: { youtube: "connected" } | { youtube: "error"; reason: YouTubeOAuthErrorReason | string },
): NextResponse {
    const url = new URL("/admin/settings/integrations", request.url);
    url.searchParams.set("youtube", params.youtube);
    if (params.youtube === "error") {
        url.searchParams.set("reason", params.reason);
    }
    return clearOAuthStateCookie(NextResponse.redirect(url));
}

/**
 * GET /api/youtube/callback
 * Completes the Google OAuth flow:
 * 1. Verifies the caller is still an authenticated Admin.
 * 2. Verifies the signed OAuth state cookie using timing-safe comparison.
 * 3. Exchanges the code, validates required scopes + YouTube channel, encrypts & saves refresh token.
 * 4. Clears state cookie and redirects to `/admin/settings/integrations`.
 */
export async function GET(request: NextRequest) {
    const admin = await requireAdmin();
    if (!admin.ok) {
        return clearOAuthStateCookie(admin.response);
    }

    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const oauthError = searchParams.get("error");
    const savedCookie = request.cookies.get(YOUTUBE_OAUTH_STATE_COOKIE)?.value;

    if (oauthError) {
        return redirectToIntegrations(request, {
            youtube: "error",
            reason: oauthError === "access_denied" ? "access_denied" : "oauth_failed",
        });
    }

    if (!verifyOAuthTransaction(state, savedCookie, admin.user.id)) {
        return redirectToIntegrations(request, {
            youtube: "error",
            reason: "invalid_state",
        });
    }

    if (!code) {
        return redirectToIntegrations(request, {
            youtube: "error",
            reason: "missing_code",
        });
    }

    try {
        await completeYouTubeOAuth(code);
        return redirectToIntegrations(request, { youtube: "connected" });
    } catch (error) {
        const reason = error instanceof YouTubeIntegrationError ? error.reason : "oauth_failed";
        console.error("YouTube OAuth callback failed:", reason);
        return redirectToIntegrations(request, { youtube: "error", reason });
    }
}

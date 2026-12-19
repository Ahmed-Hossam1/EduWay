import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/authorization/requireAdmin";
import {
    createOAuthTransaction,
    YouTubeIntegrationError,
} from "@/lib/youtube/client";
import { YOUTUBE_OAUTH_STATE_COOKIE, YOUTUBE_OAUTH_STATE_TTL_SECONDS } from "@/lib/youtube/oauthState";

/**
 * GET /api/youtube/connect
 * Starts the Google OAuth flow to connect the single platform YouTube channel.
 * Restricted to authenticated Admin users only.
 */
export async function GET(request: NextRequest) {
    const admin = await requireAdmin();
    if (!admin.ok) {
        return admin.response;
    }

    try {
        const { cookieValue, authorizationUrl } = createOAuthTransaction(admin.user.id);

        const response = NextResponse.redirect(authorizationUrl);
        response.cookies.set(YOUTUBE_OAUTH_STATE_COOKIE, cookieValue, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: YOUTUBE_OAUTH_STATE_TTL_SECONDS,
        });

        return response;
    } catch (error) {
        const reason = error instanceof YouTubeIntegrationError ? error.reason : "config_error";
        console.error("Failed to start YouTube OAuth flow:", error instanceof Error ? error.message : "Unknown error");

        const redirectUrl = new URL("/admin/settings/integrations", request.url);
        redirectUrl.searchParams.set("youtube", "error");
        redirectUrl.searchParams.set("reason", reason);
        return NextResponse.redirect(redirectUrl);
    }
}

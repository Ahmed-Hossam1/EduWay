import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { google, youtube_v3 } from "googleapis";
import { getYouTubeEncryptionKey } from "./encryption";
import {
    getYouTubeConnectionCredentials,
    saveYouTubeConnection,
    updateYouTubeChannelMetadata,
    updateYouTubeRefreshToken,
} from "./connection";
import { YOUTUBE_OAUTH_SCOPES, YouTubeChannelInfo, YouTubeOAuthErrorReason } from "./types";

export const YOUTUBE_OAUTH_STATE_COOKIE = "youtube_oauth_state";
export const YOUTUBE_OAUTH_STATE_TTL_SECONDS = 10 * 60; // 10 minutes

export class YouTubeIntegrationError extends Error {
    readonly reason: YouTubeOAuthErrorReason | "not_connected" | "credentials_revoked";
    readonly statusCode: number;

    constructor(
        message: string,
        reason: YouTubeOAuthErrorReason | "not_connected" | "credentials_revoked",
        statusCode = 500,
    ) {
        super(message);
        this.name = "YouTubeIntegrationError";
        this.reason = reason;
        this.statusCode = statusCode;
    }
}

type GoogleOAuthConfig = {
    clientId: string;
    clientSecret: string;
    redirectUri: string;
};

/**
 * Validates required YouTube/Google OAuth environment variables at runtime.
 * Also validates the 32-byte encryption key eagerly before starting an OAuth flow.
 */
export function validateYouTubeRuntimeConfig(): GoogleOAuthConfig {
    const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
    const redirectUri = process.env.GOOGLE_REDIRECT_URI?.trim();

    if (!clientId) {
        throw new YouTubeIntegrationError("Missing GOOGLE_CLIENT_ID environment variable.", "config_error", 500);
    }
    if (!clientSecret) {
        throw new YouTubeIntegrationError("Missing GOOGLE_CLIENT_SECRET environment variable.", "config_error", 500);
    }
    if (!redirectUri) {
        throw new YouTubeIntegrationError("Missing GOOGLE_REDIRECT_URI environment variable.", "config_error", 500);
    }

    try {
        new URL(redirectUri);
    } catch {
        throw new YouTubeIntegrationError("GOOGLE_REDIRECT_URI must be a valid URL.", "config_error", 500);
    }

    // Ensure the 32-byte encryption key is valid before initiating/completing OAuth
    try {
        getYouTubeEncryptionKey();
    } catch (err) {
        throw new YouTubeIntegrationError(
            err instanceof Error ? err.message : "Invalid YouTube encryption key.",
            "config_error",
            500,
        );
    }

    return { clientId, clientSecret, redirectUri };
}

function createYouTubeOAuthClient() {
    const { clientId, clientSecret, redirectUri } = validateYouTubeRuntimeConfig();
    return new google.auth.OAuth2(clientId, clientSecret, redirectUri);
}

/**
 * Derives an HMAC signing key for the short-lived OAuth state cookie from server-only secrets.
 */
function getOAuthStateSigningKey(): Buffer {
    return getYouTubeEncryptionKey();
}

function signStatePayload(payload: string): string {
    return createHmac("sha256", getOAuthStateSigningKey()).update(payload).digest("hex");
}

function safeEqualStrings(a: string, b: string): boolean {
    const bufA = Buffer.from(a, "utf8");
    const bufB = Buffer.from(b, "utf8");
    if (bufA.length !== bufB.length) return false;
    return timingSafeEqual(bufA, bufB);
}

/**
 * Generates a cryptographically secure OAuth `state` and a signed HttpOnly cookie value
 * bound to the initiating Admin's user ID and a short expiration timestamp.
 */
export function createOAuthTransaction(adminUserId: string): {
    state: string;
    cookieValue: string;
    authorizationUrl: string;
} {
    const oauth2Client = createYouTubeOAuthClient();
    const state = randomBytes(32).toString("hex");
    const expiresAt = Date.now() + YOUTUBE_OAUTH_STATE_TTL_SECONDS * 1000;
    const payload = `${state}.${adminUserId}.${expiresAt}`;
    const signature = signStatePayload(payload);
    const cookieValue = `${payload}.${signature}`;

    const authorizationUrl = oauth2Client.generateAuthUrl({
        access_type: "offline",
        scope: [...YOUTUBE_OAUTH_SCOPES],
        include_granted_scopes: true,
        prompt: "consent",
        state,
    });

    return { state, cookieValue, authorizationUrl };
}

/**
 * Verifies the OAuth `state` query parameter against the signed HttpOnly cookie
 * using constant-time comparison, checking expiration and matching Admin user ID.
 */
export function verifyOAuthTransaction(
    returnedState: string | null,
    cookieValue: string | undefined,
    currentAdminUserId: string,
): boolean {
    if (!returnedState || !cookieValue) {
        return false;
    }

    const parts = cookieValue.split(".");
    if (parts.length !== 4) {
        return false;
    }

    const [savedState, savedUserId, expiresAtRaw, signature] = parts;
    if (!savedState || !savedUserId || !expiresAtRaw || !signature) {
        return false;
    }

    const payload = `${savedState}.${savedUserId}.${expiresAtRaw}`;
    const expectedSignature = signStatePayload(payload);

    if (!safeEqualStrings(signature, expectedSignature)) {
        return false;
    }

    const expiresAt = Number(expiresAtRaw);
    if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) {
        return false;
    }

    if (!safeEqualStrings(returnedState, savedState)) {
        return false;
    }

    if (!safeEqualStrings(currentAdminUserId, savedUserId)) {
        return false;
    }

    return true;
}

function hasRequiredYouTubeScopes(grantedScopeHeader?: string): boolean {
    if (!grantedScopeHeader) {
        return false;
    }

    const granted = new Set(grantedScopeHeader.split(/\s+/).filter(Boolean));
    // Full youtube scope covers both upload and readonly
    if (granted.has("https://www.googleapis.com/auth/youtube")) {
        return true;
    }

    return YOUTUBE_OAUTH_SCOPES.every((scope) => granted.has(scope));
}

function isGoogleInvalidGrantError(error: unknown): boolean {
    if (!error || typeof error !== "object") return false;
    const errObj = error as {
        code?: unknown;
        message?: unknown;
        response?: { data?: { error?: unknown } };
    };
    const errorCode = errObj.response?.data?.error;
    if (errorCode === "invalid_grant") return true;
    if (typeof errObj.message === "string" && errObj.message.includes("invalid_grant")) return true;
    return false;
}

/**
 * Exchanges the Google OAuth authorization code for tokens, validates scopes & YouTube channel,
 * encrypts the refresh token, and saves the primary connection.
 * Does NOT overwrite a working connection if validation fails.
 */
export async function completeYouTubeOAuth(code: string): Promise<YouTubeChannelInfo> {
    const oauth2Client = createYouTubeOAuthClient();

    let tokens;
    try {
        const result = await oauth2Client.getToken(code);
        tokens = result.tokens;
    } catch (error) {
        console.error("YouTube OAuth code exchange failed.");
        if (isGoogleInvalidGrantError(error)) {
            throw new YouTubeIntegrationError("Authorization code is invalid or expired.", "oauth_failed", 400);
        }
        throw new YouTubeIntegrationError("Failed to exchange authorization code.", "oauth_failed", 502);
    }

    if (tokens.scope && !hasRequiredYouTubeScopes(tokens.scope)) {
        throw new YouTubeIntegrationError(
            "Insufficient YouTube permissions granted. Both upload and read permissions are required.",
            "insufficient_scopes",
            403,
        );
    }

    oauth2Client.setCredentials(tokens);

    const youtube = google.youtube({
        version: "v3",
        auth: oauth2Client,
    });

    let channelId: string | null = null;
    let channelTitle: string | null = null;

    try {
        const { data } = await youtube.channels.list({
            part: ["snippet"],
            mine: true,
        });

        const channel = data.items?.[0];
        channelId = channel?.id ?? null;
        channelTitle = channel?.snippet?.title ?? null;
    } catch {
        console.error("Failed to fetch YouTube channel details during OAuth callback.");
        throw new YouTubeIntegrationError("Unable to verify YouTube channel with Google.", "oauth_failed", 502);
    }

    if (!channelId || !channelTitle) {
        throw new YouTubeIntegrationError(
            "No YouTube channel was found for this Google account.",
            "no_channel",
            404,
        );
    }

    if (tokens.refresh_token) {
        return await saveYouTubeConnection({
            channelId,
            channelTitle,
            refreshToken: tokens.refresh_token,
        });
    }

    // Handle case where Google omits refresh_token on re-consent:
    // preserve the existing working connection ONLY if it belongs to the same channel.
    const existing = await getYouTubeConnectionCredentials().catch(() => null);
    if (existing && existing.channelId === channelId && existing.refreshToken) {
        return await updateYouTubeChannelMetadata(channelId, channelTitle);
    }

    throw new YouTubeIntegrationError(
        "Google did not provide a refresh token. Please revoke app access in your Google Account permissions and reconnect.",
        "missing_refresh_token",
        400,
    );
}

/**
 * Reusable YouTube Data API v3 client factory for trusted server-side operations (e.g. future uploads).
 *
 * - Reads encrypted refresh token from Supabase and decrypts in server memory.
 * - Uses Google OAuth2 automatic access-token refresh (kept strictly in runtime memory).
 * - Never persists access tokens or returns any credentials.
 * - Persists rotated refresh tokens securely if Google emits a new one.
 */
export async function getYouTubeClient(): Promise<youtube_v3.Youtube> {
    const credentials = await getYouTubeConnectionCredentials();
    if (!credentials) {
        throw new YouTubeIntegrationError(
            "No YouTube channel is connected. An administrator must connect the platform YouTube channel.",
            "not_connected",
            404,
        );
    }

    const oauth2Client = createYouTubeOAuthClient();

    oauth2Client.on("tokens", (tokens) => {
        if (tokens.refresh_token) {
            void updateYouTubeRefreshToken(tokens.refresh_token);
        }
    });

    oauth2Client.setCredentials({
        refresh_token: credentials.refreshToken,
    });

    // Trigger/verify access token refresh in memory so revoked credentials fail explicitly and safely
    try {
        const accessTokenResponse = await oauth2Client.getAccessToken();
        if (!accessTokenResponse?.token) {
            throw new Error("Missing access token after refresh.");
        }
    } catch (error) {
        if (isGoogleInvalidGrantError(error)) {
            throw new YouTubeIntegrationError(
                "The YouTube connection has expired or been revoked. Please reconnect the channel.",
                "credentials_revoked",
                401,
            );
        }
        throw new YouTubeIntegrationError(
            "Unable to authenticate with the YouTube API.",
            "oauth_failed",
            502,
        );
    }

    return google.youtube({
        version: "v3",
        auth: oauth2Client,
    });
}

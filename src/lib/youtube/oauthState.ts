import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { getYouTubeEncryptionKey } from "./encryption";

/**
 * The OAuth `state` of the "Connect YouTube channel" flow (protection against CSRF):
 *   connect  → a random state + a signed HttpOnly cookie "<state>.<admin id>.<expires>.<signature>"
 *   callback → Google sends the state back; it must match the cookie, the signature, the admin and the time
 */

export const YOUTUBE_OAUTH_STATE_COOKIE = "youtube_oauth_state";
export const YOUTUBE_OAUTH_STATE_TTL_SECONDS = 10 * 60; // 10 minutes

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
 * A cryptographically secure OAuth `state` and its signed HttpOnly cookie value,
 * bound to the initiating Admin's user ID and a short expiration timestamp.
 */
export function createOAuthState(adminUserId: string): { state: string; cookieValue: string } {
    const state = randomBytes(32).toString("hex");
    const expiresAt = Date.now() + YOUTUBE_OAUTH_STATE_TTL_SECONDS * 1000;
    const payload = `${state}.${adminUserId}.${expiresAt}`;
    const signature = signStatePayload(payload);
    return { state, cookieValue: `${payload}.${signature}` };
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

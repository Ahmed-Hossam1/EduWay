import "server-only";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

/**
 * Encryption format (versioned for future key rotation):
 *
 *   v1:<base64(iv[12 bytes] || authTag[16 bytes] || ciphertext[>= 1 byte])>
 *
 * - Algorithm: AES-256-GCM
 * - Key: 32-byte key decoded from 64-character hex `YOUTUBE_TOKEN_ENCRYPTION_KEY`
 * - IV: Fresh cryptographically random 12 bytes per encryption
 * - Auth tag: 16-byte GCM authentication tag verified on decryption
 *
 * Future key rotation:
 *   Add a `v2:` prefix mapped to a new env key when rotating keys, while keeping
 *   `v1:` decryption available until all rows in `youtube_connections` are re-encrypted.
 */
const ENCRYPTION_VERSION = "v1";
const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;
const MIN_BINARY_LENGTH = IV_LENGTH + AUTH_TAG_LENGTH + 1;
const HEX_KEY_REGEX = /^[0-9a-fA-F]{64}$/;

export function getYouTubeEncryptionKey(): Buffer {
    const secret = process.env.YOUTUBE_TOKEN_ENCRYPTION_KEY?.trim();

    if (!secret) {
        throw new Error("Missing YOUTUBE_TOKEN_ENCRYPTION_KEY environment variable.");
    }

    if (!HEX_KEY_REGEX.test(secret)) {
        throw new Error(
            "Invalid YOUTUBE_TOKEN_ENCRYPTION_KEY. Expected a 64-character hexadecimal string (32 bytes).",
        );
    }

    const key = Buffer.from(secret, "hex");
    if (key.length !== 32) {
        throw new Error("Invalid encryption key length. Expected 32 bytes.");
    }

    return key;
}

export function encryptToken(token: string): string {
    if (typeof token !== "string" || token.length === 0) {
        throw new Error("Cannot encrypt an empty token.");
    }

    const key = getYouTubeEncryptionKey();
    const iv = randomBytes(IV_LENGTH);

    const cipher = createCipheriv(ALGORITHM, key, iv, { authTagLength: AUTH_TAG_LENGTH });
    const encrypted = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
    const authTag = cipher.getAuthTag();

    const packed = Buffer.concat([iv, authTag, encrypted]).toString("base64");
    return `${ENCRYPTION_VERSION}:${packed}`;
}

export function decryptToken(payload: string): string {
    if (typeof payload !== "string" || payload.length === 0) {
        throw new Error("Invalid encrypted token payload.");
    }

    const separatorIndex = payload.indexOf(":");
    if (separatorIndex === -1) {
        throw new Error("Malformed encrypted token payload: missing version prefix.");
    }

    const version = payload.slice(0, separatorIndex);
    const encoded = payload.slice(separatorIndex + 1);

    if (version !== ENCRYPTION_VERSION) {
        throw new Error(`Unsupported encrypted token version: ${version}`);
    }

    if (!encoded || !/^[A-Za-z0-9+/]+=*$/.test(encoded) || encoded.length % 4 !== 0) {
        throw new Error("Malformed encrypted token payload: invalid base64 encoding.");
    }

    const key = getYouTubeEncryptionKey();
    const buffer = Buffer.from(encoded, "base64");

    if (buffer.length < MIN_BINARY_LENGTH) {
        throw new Error("Invalid encrypted token payload: payload too short.");
    }

    const iv = buffer.subarray(0, IV_LENGTH);
    const authTag = buffer.subarray(IV_LENGTH, IV_LENGTH + AUTH_TAG_LENGTH);
    const encrypted = buffer.subarray(IV_LENGTH + AUTH_TAG_LENGTH);

    try {
        const decipher = createDecipheriv(ALGORITHM, key, iv, { authTagLength: AUTH_TAG_LENGTH });
        decipher.setAuthTag(authTag);

        const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
        const token = decrypted.toString("utf8");

        if (!token) {
            throw new Error("Decrypted token is empty.");
        }

        return token;
    } catch {
        throw new Error("Failed to decrypt YouTube refresh token: authentication failed or payload corrupted.");
    }
}

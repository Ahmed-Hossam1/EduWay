import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { decryptToken, encryptToken } from "./encryption";
import {
    SaveYouTubeConnectionInput,
    YOUTUBE_PRIMARY_CONNECTION_KEY,
    YouTubeChannelInfo,
    YouTubeConnectionStatus,
} from "./types";

const TABLE = "youtube_connections";

export type YouTubeConnectionCredentials = {
    channelId: string;
    channelTitle: string;
    refreshToken: string;
};

/**
 * Persists the single platform YouTube channel connection (`connection_key = "primary"`).
 * Encrypts the refresh token before storage and avoids unnecessary DB writes if nothing changed.
 * Never returns the encrypted or decrypted refresh token.
 */
export async function saveYouTubeConnection(input: SaveYouTubeConnectionInput): Promise<YouTubeChannelInfo> {
    const channelId = input.channelId.trim();
    const channelTitle = input.channelTitle.trim();
    const refreshToken = input.refreshToken;

    if (!channelId || !channelTitle) {
        throw new Error("Valid YouTube channel ID and title are required.");
    }
    if (!refreshToken) {
        throw new Error("A YouTube refresh token is required to save the connection.");
    }

    const supabase = createSupabaseAdminClient();

    // Check existing record first so we skip unnecessary database updates if identical
    const { data: existing, error: fetchError } = await supabase
        .from(TABLE)
        .select("channel_id, channel_title, encrypted_refresh_token")
        .eq("connection_key", YOUTUBE_PRIMARY_CONNECTION_KEY)
        .maybeSingle();

    if (fetchError) {
        console.error("Failed to check existing YouTube connection:", fetchError.message);
        throw new Error("Failed to inspect existing YouTube connection.");
    }

    if (existing && existing.channel_id === channelId && existing.channel_title === channelTitle) {
        try {
            const existingToken = decryptToken(existing.encrypted_refresh_token);
            if (existingToken === refreshToken) {
                return { id: channelId, title: channelTitle };
            }
        } catch {
            // Existing payload cannot be decrypted with current key -> proceed with re-encryption upsert
        }
    }

    const encryptedRefreshToken = encryptToken(refreshToken);

    const { error: upsertError } = await supabase.from(TABLE).upsert(
        {
            connection_key: YOUTUBE_PRIMARY_CONNECTION_KEY,
            channel_id: channelId,
            channel_title: channelTitle,
            encrypted_refresh_token: encryptedRefreshToken,
            updated_at: new Date().toISOString(),
        },
        { onConflict: "connection_key" },
    );

    if (upsertError) {
        console.error("Failed to save YouTube connection:", upsertError.message);
        throw new Error("Failed to save YouTube connection.");
    }

    return { id: channelId, title: channelTitle };
}

/**
 * Updates only the channel metadata (e.g., if Google omitted refresh_token on re-consent for the same channel).
 */
export async function updateYouTubeChannelMetadata(channelId: string, channelTitle: string): Promise<YouTubeChannelInfo> {
    const supabase = createSupabaseAdminClient();

    const { data: existing, error: fetchError } = await supabase
        .from(TABLE)
        .select("channel_id, channel_title")
        .eq("connection_key", YOUTUBE_PRIMARY_CONNECTION_KEY)
        .maybeSingle();

    if (fetchError) {
        console.error("Failed to read YouTube connection metadata:", fetchError.message);
        throw new Error("Failed to inspect YouTube connection.");
    }

    if (!existing) {
        throw new Error("No existing YouTube connection found.");
    }

    if (existing.channel_id === channelId && existing.channel_title === channelTitle) {
        return { id: channelId, title: channelTitle };
    }

    const { error: updateError } = await supabase
        .from(TABLE)
        .update({
            channel_id: channelId,
            channel_title: channelTitle,
            updated_at: new Date().toISOString(),
        })
        .eq("connection_key", YOUTUBE_PRIMARY_CONNECTION_KEY);

    if (updateError) {
        console.error("Failed to update YouTube channel metadata:", updateError.message);
        throw new Error("Failed to update YouTube connection.");
    }

    return { id: channelId, title: channelTitle };
}

/**
 * Updates only the encrypted refresh token when Google issues a rotated refresh token.
 */
export async function updateYouTubeRefreshToken(refreshToken: string): Promise<void> {
    if (!refreshToken) return;

    const supabase = createSupabaseAdminClient();
    const { data: existing, error: fetchError } = await supabase
        .from(TABLE)
        .select("encrypted_refresh_token")
        .eq("connection_key", YOUTUBE_PRIMARY_CONNECTION_KEY)
        .maybeSingle();

    if (fetchError || !existing) {
        return;
    }

    try {
        if (decryptToken(existing.encrypted_refresh_token) === refreshToken) {
            return;
        }
    } catch {
        // Proceed to re-encrypt with the new refresh token
    }

    const encryptedRefreshToken = encryptToken(refreshToken);
    const { error: updateError } = await supabase
        .from(TABLE)
        .update({
            encrypted_refresh_token: encryptedRefreshToken,
            updated_at: new Date().toISOString(),
        })
        .eq("connection_key", YOUTUBE_PRIMARY_CONNECTION_KEY);

    if (updateError) {
        console.error("Failed to persist rotated YouTube refresh token:", updateError.message);
    }
}

/**
 * Returns ONLY public connection status & channel metadata.
 * Never queries or returns tokens.
 */
export async function getYouTubeConnection(): Promise<YouTubeConnectionStatus> {
    const supabase = createSupabaseAdminClient();

    const { data, error } = await supabase
        .from(TABLE)
        .select("channel_id, channel_title")
        .eq("connection_key", YOUTUBE_PRIMARY_CONNECTION_KEY)
        .maybeSingle();

    if (error) {
        console.error("Failed to fetch YouTube connection status:", error.message);
        throw new Error("Failed to load YouTube connection status.");
    }

    if (!data || !data.channel_id) {
        return { connected: false, channel: null };
    }

    return {
        connected: true,
        channel: {
            id: data.channel_id,
            title: data.channel_title ?? "Connected Channel",
        },
    };
}

/**
 * Internal server-only helper to load and decrypt the stored refresh token
 * for building an authenticated Google OAuth2 client.
 */
export async function getYouTubeConnectionCredentials(): Promise<YouTubeConnectionCredentials | null> {
    const supabase = createSupabaseAdminClient();

    const { data, error } = await supabase
        .from(TABLE)
        .select("channel_id, channel_title, encrypted_refresh_token")
        .eq("connection_key", YOUTUBE_PRIMARY_CONNECTION_KEY)
        .maybeSingle();

    if (error) {
        console.error("Failed to load YouTube connection credentials:", error.message);
        throw new Error("Failed to load YouTube connection.");
    }

    if (!data || !data.encrypted_refresh_token || !data.channel_id) {
        return null;
    }

    const refreshToken = decryptToken(data.encrypted_refresh_token);

    return {
        channelId: data.channel_id,
        channelTitle: data.channel_title ?? "Connected Channel",
        refreshToken,
    };
}

/**
 * Deletes the primary YouTube channel connection.
 */
export async function deleteYouTubeConnection(): Promise<void> {
    const supabase = createSupabaseAdminClient();

    const { error } = await supabase
        .from(TABLE)
        .delete()
        .eq("connection_key", YOUTUBE_PRIMARY_CONNECTION_KEY);

    if (error) {
        console.error("Failed to delete YouTube connection:", error.message);
        throw new Error("Failed to disconnect YouTube channel.");
    }
}

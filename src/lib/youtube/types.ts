export const YOUTUBE_PRIMARY_CONNECTION_KEY = "primary" as const;

export const YOUTUBE_OAUTH_SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube.readonly",
] as const;

export type YouTubeChannelInfo = {
    id: string;
    title: string;
};

export type YouTubeConnectionStatus =
    | {
          connected: true;
          channel: YouTubeChannelInfo;
      }
    | {
          connected: false;
          channel: null;
      };

export type YouTubeConnectionRow = {
    id: string;
    connection_key: string;
    channel_id: string | null;
    channel_title: string | null;
    encrypted_refresh_token: string;
    created_at: string;
    updated_at: string;
};

export type SaveYouTubeConnectionInput = {
    channelId: string;
    channelTitle: string;
    refreshToken: string;
};

export type YouTubeOAuthErrorReason =
    | "access_denied"
    | "missing_code"
    | "invalid_state"
    | "insufficient_scopes"
    | "missing_refresh_token"
    | "no_channel"
    | "oauth_failed"
    | "config_error";

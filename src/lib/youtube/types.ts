export const YOUTUBE_PRIMARY_CONNECTION_KEY = "primary" as const;

// upload → teachers' lesson videos | readonly → check a video / its status
// force-ssl → delete a video (when its lesson / course is deleted or the video is replaced)
// A new scope here → the admin must connect the channel again (Google asks for the new permission)
export const YOUTUBE_OAUTH_SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube.readonly",
    "https://www.googleapis.com/auth/youtube.force-ssl",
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

// A video of ours on YouTube, as the app sees it (the same values as the "status" columns in the database)
//   processing → uploaded, YouTube is still making it playable
//   ready      → it plays   |   failed → YouTube rejected it / it is gone (the teacher uploads again)
export type YouTubeVideoStatus = "processing" | "ready" | "failed";

// What a video of ours belongs to (written on the video as a tag, so we can check it later)
export type YouTubeVideoOwner = { kind: "lesson"; lessonId: string } | { kind: "course"; courseId: string };

export type YouTubeOAuthErrorReason =
    | "access_denied"
    | "missing_code"
    | "invalid_state"
    | "insufficient_scopes"
    | "missing_refresh_token"
    | "no_channel"
    | "oauth_failed"
    | "config_error";

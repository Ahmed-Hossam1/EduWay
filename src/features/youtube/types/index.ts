import { YouTubeConnectionStatus } from "@/lib/youtube/types";

// What DELETE /api/youtube/disconnect answers (the connection status itself is ONE type: lib/youtube/types)
export type DisconnectYouTubeResponse = YouTubeConnectionStatus & {
    message: string;
};

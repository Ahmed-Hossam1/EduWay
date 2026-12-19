import { apiClient } from "@/lib/axios/apiClient";
import { YouTubeConnectionStatus } from "@/lib/youtube/types";
import { DisconnectYouTubeResponse } from "../types";

// GET /api/youtube/status → is the platform channel connected? (+ its name and id, never a token)
export const getYouTubeStatusService = async () => {
    return await apiClient.get<YouTubeConnectionStatus>("/youtube/status");
};

// DELETE /api/youtube/disconnect → forget the platform channel (the stored refresh token is deleted)
export const disconnectYouTubeService = async () => {
    return await apiClient.delete<DisconnectYouTubeResponse>("/youtube/disconnect");
};

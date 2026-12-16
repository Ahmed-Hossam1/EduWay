import { apiClient } from "@/lib/axios/apiClient";
import { DisconnectYouTubeResponse, YouTubeConnectionStatus } from "../types";

export const getYouTubeStatusService = async (): Promise<YouTubeConnectionStatus> => {
    return await apiClient.get<YouTubeConnectionStatus>("/youtube/status");
};

export const disconnectYouTubeService = async (): Promise<DisconnectYouTubeResponse> => {
    return await apiClient.delete<DisconnectYouTubeResponse>("/youtube/disconnect");
};

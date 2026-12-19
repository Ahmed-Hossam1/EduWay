import { useQuery } from "@tanstack/react-query";
import { YouTubeConnectionStatus } from "@/lib/youtube/types";
import { getYouTubeStatusService } from "../services/youtube";

export const YOUTUBE_STATUS_QUERY_KEY = ["youtube-status"] as const;

/**
 * The platform YouTube channel connection (admin integrations page).
 * The page loads it on the server first (initialStatus) → no request on the first render;
 * "Refresh" asks our API again.
 *
 *   const { status, refresh, isRefreshing } = useYouTubeStatus(initialStatus);
 */
export const useYouTubeStatus = (initialStatus: YouTubeConnectionStatus) => {
    const { data, refetch, isFetching } = useQuery({
        queryKey: YOUTUBE_STATUS_QUERY_KEY,
        queryFn: getYouTubeStatusService,
        initialData: initialStatus,
        staleTime: Infinity, // it changes only when the admin connects / disconnects (then we refresh)
    });

    return { status: data, refresh: refetch, isRefreshing: isFetching };
};

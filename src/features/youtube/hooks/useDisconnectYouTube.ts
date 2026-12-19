import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/axios/getErrorMessage";
import { disconnectYouTubeService } from "../services/youtube";
import { YOUTUBE_STATUS_QUERY_KEY } from "./useYouTubeStatus";

/**
 * Disconnect the platform YouTube channel (teachers can't upload videos until an admin connects one again).
 *
 *   disconnect(undefined, { onSuccess: closeDialog });
 */
export const useDisconnectYouTube = () => {
    const router = useRouter();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: disconnectYouTubeService,

        onSuccess: (result) => {
            // the answer has the new status → show it right away (no extra request)
            queryClient.setQueryData(YOUTUBE_STATUS_QUERY_KEY, {
                connected: false,
                channel: null,
            });
            toast.success(result.message || "YouTube channel disconnected");
            router.refresh();
        },

        onError: (error) => {
            console.error(error);
            toast.error(getErrorMessage(error, "Failed to disconnect the YouTube channel"));
        },
    });
};

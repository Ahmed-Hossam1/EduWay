"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/axios/getErrorMessage";
import { disconnectYouTubeService, getYouTubeStatusService } from "../services/youtube-service";
import { YouTubeConnectionStatus } from "../types";

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
    access_denied: "YouTube authorization was cancelled.",
    missing_code: "Authorization code was missing from Google's response.",
    invalid_state: "Security verification failed or expired. Please try connecting again.",
    insufficient_scopes: "Please grant both YouTube upload and read permissions to connect the channel.",
    missing_refresh_token:
        "Google did not issue a refresh token. Revoke EduWay access in your Google Account security settings and try again.",
    no_channel: "No YouTube channel was found on that Google account.",
    config_error: "YouTube integration is missing required server configuration.",
    oauth_failed: "Could not complete YouTube connection. Please try again.",
};

function getRedirectFeedback(youtubeParam: string | null, reasonParam: string | null): {
    error: string | null;
    success: string | null;
} {
    if (youtubeParam === "connected") {
        return {
            error: null,
            success: "Platform YouTube channel connected successfully.",
        };
    }

    if (youtubeParam === "error") {
        return {
            error: (reasonParam && OAUTH_ERROR_MESSAGES[reasonParam]) || OAUTH_ERROR_MESSAGES.oauth_failed,
            success: null,
        };
    }

    return { error: null, success: null };
}

export function useYouTubeConnection(initialStatus: YouTubeConnectionStatus) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const handledRedirectRef = useRef<string | null>(null);

    const youtubeParam = searchParams.get("youtube");
    const reasonParam = searchParams.get("reason");
    const initialFeedback = getRedirectFeedback(youtubeParam, reasonParam);

    const [status, setStatus] = useState<YouTubeConnectionStatus>(initialStatus);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);
    const [isDisconnecting, setIsDisconnecting] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(initialFeedback.error);
    const [successMessage, setSuccessMessage] = useState<string | null>(initialFeedback.success);

    const refreshStatus = useCallback(async () => {
        setIsRefreshing(true);
        try {
            const latest = await getYouTubeStatusService();
            setStatus(latest);
        } catch (error) {
            const message = getErrorMessage(error, "Failed to refresh YouTube connection status.");
            setErrorMessage(message);
            toast.error(message);
        } finally {
            setIsRefreshing(false);
        }
    }, []);

    useEffect(() => {
        if (!youtubeParam) return;

        const signature = `${youtubeParam}:${reasonParam ?? ""}`;
        if (handledRedirectRef.current === signature) return;
        handledRedirectRef.current = signature;

        const feedback = getRedirectFeedback(youtubeParam, reasonParam);
        if (feedback.success) {
            toast.success(feedback.success);
        } else if (feedback.error) {
            toast.error(feedback.error);
        }

        router.replace("/admin/settings/integrations", { scroll: false });
    }, [youtubeParam, reasonParam, router]);

    const connect = useCallback(() => {
        setErrorMessage(null);
        setSuccessMessage(null);
        setIsConnecting(true);
        // Full browser navigation is required because /api/youtube/connect redirects externally to Google OAuth.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.href = "/api/youtube/connect";
    }, []);

    const disconnect = useCallback(async () => {
        setErrorMessage(null);
        setSuccessMessage(null);
        setIsDisconnecting(true);
        try {
            const result = await disconnectYouTubeService();
            setStatus(
                result.connected
                    ? { connected: true, channel: result.channel }
                    : { connected: false, channel: null },
            );
            setSuccessMessage("YouTube channel disconnected.");
            toast.success(result.message || "YouTube channel disconnected.");
            router.refresh();
            return true;
        } catch (error) {
            const message = getErrorMessage(error, "Failed to disconnect YouTube channel.");
            setErrorMessage(message);
            toast.error(message);
            return false;
        } finally {
            setIsDisconnecting(false);
        }
    }, [router]);

    return {
        status,
        isRefreshing,
        isConnecting,
        isDisconnecting,
        errorMessage,
        successMessage,
        connect,
        disconnect,
        refreshStatus,
    };
}

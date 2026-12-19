import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

// /api/youtube/callback sends the admin back with ?youtube=error&reason=<reason> → what the admin reads
const OAUTH_ERROR_MESSAGES: Record<string, string> = {
    access_denied: "YouTube authorization was cancelled.",
    missing_code: "Authorization code was missing from Google's response.",
    invalid_state: "Security verification failed or expired. Please try connecting again.",
    insufficient_scopes: "Please grant all the YouTube permissions (upload, read and manage) to connect the channel.",
    missing_refresh_token:
        "Google did not issue a refresh token. Revoke EduWay access in your Google Account security settings and try again.",
    no_channel: "No YouTube channel was found on that Google account.",
    config_error: "YouTube integration is missing required server configuration.",
    oauth_failed: "Could not complete YouTube connection. Please try again.",
};

type RedirectFeedback = { error: string | null; success: string | null };

// ?youtube=connected → success | ?youtube=error&reason=... → its message | nothing → no message
function getRedirectFeedback(youtubeParam: string | null, reasonParam: string | null): RedirectFeedback {
    if (youtubeParam === "connected") {
        return { error: null, success: "Platform YouTube channel connected successfully." };
    }
    if (youtubeParam === "error") {
        return {
            error: (reasonParam && OAUTH_ERROR_MESSAGES[reasonParam]) || OAUTH_ERROR_MESSAGES.oauth_failed,
            success: null,
        };
    }
    return { error: null, success: null };
}

/**
 * After the Google consent screen the callback sends the admin back to the integrations page
 * with ?youtube=connected or ?youtube=error&reason=... → a toast + a message on the card,
 * then the URL is cleaned (a refresh doesn't show the message again).
 *
 *   const feedback = useYouTubeRedirectFeedback(); // { error, success }
 */
export const useYouTubeRedirectFeedback = (): RedirectFeedback => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const youtubeParam = searchParams.get("youtube");
    const reasonParam = searchParams.get("reason");

    // read ONCE: the message stays on the card after the URL is cleaned
    const [feedback] = useState(() => getRedirectFeedback(youtubeParam, reasonParam));

    useEffect(() => {
        if (!youtubeParam) return;

        const current = getRedirectFeedback(youtubeParam, reasonParam);
        if (current.success) toast.success(current.success);
        if (current.error) toast.error(current.error);

        router.replace("/admin/settings/integrations", { scroll: false });
    }, [youtubeParam, reasonParam, router]);

    return feedback;
};

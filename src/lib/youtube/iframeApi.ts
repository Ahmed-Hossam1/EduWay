// The YouTube IFrame Player API (browser only): lets our page control a YouTube iframe and read its time.
// https://developers.google.com/youtube/iframe_api_reference — we load YouTube's script once, then use window.YT.

// only what we use from the API
export type YouTubePlayerInstance = {
    getCurrentTime: () => number; // seconds
    getDuration: () => number; // seconds (0 until the video is loaded)
    destroy: () => void;
};

type YouTubePlayerOptions = {
    videoId: string;
    host?: string;
    playerVars?: Record<string, number | string>;
    events?: {
        onStateChange?: (event: { data: number }) => void;
    };
};

type YouTubeIframeApi = {
    Player: new (element: HTMLElement, options: YouTubePlayerOptions) => YouTubePlayerInstance;
    PlayerState: { PLAYING: number };
};

declare global {
    interface Window {
        YT?: YouTubeIframeApi;
        onYouTubeIframeAPIReady?: () => void;
    }
}

let apiPromise: Promise<YouTubeIframeApi> | null = null;

/**
 * Load YouTube's player script ONE time for the whole app (every player waits for the same promise).
 * YouTube calls window.onYouTubeIframeAPIReady when its script is ready.
 *
 *   const YT = await loadYouTubeIframeApi();
 *   const player = new YT.Player(element, { videoId });
 */
export function loadYouTubeIframeApi(): Promise<YouTubeIframeApi> {
    if (apiPromise) return apiPromise;

    apiPromise = new Promise((resolve, reject) => {
        if (window.YT?.Player) {
            resolve(window.YT);
            return;
        }

        window.onYouTubeIframeAPIReady = () => {
            if (window.YT) resolve(window.YT);
        };

        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        script.async = true;
        script.onerror = () => {
            apiPromise = null; // the next player can try again
            reject(new Error("Couldn't load the YouTube player"));
        };
        document.head.appendChild(script);
    });

    return apiPromise;
}

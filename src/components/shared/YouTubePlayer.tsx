"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { loadYouTubeIframeApi } from "@/lib/youtube/iframeApi";
import { getYouTubeThumbnailUrl } from "@/lib/youtube/urls";

type YouTubePlayerProps = {
    videoId: string; // the video on the platform YouTube channel
    title: string;
    poster?: string | null; // our picture before playing (null → YouTube's picture of the video)
    startPlaying?: boolean; // true → no poster, the video starts right away (e.g. inside a preview window)
    className?: string;
    // called about every second while the video plays (seconds) → e.g. "95% watched → lesson done"
    onProgress?: (currentTime: number, duration: number) => void;
};

const PROGRESS_EVERY = 1000; // ms

/**
 * The ONE video player of the app: a YouTube video (youtube-nocookie = no tracking cookies before play).
 *   1- first our poster + a play button (light: YouTube's code is loaded only when the user wants to watch)
 *   2- click → YouTube's player in the same box (16:9), playing
 *   3- while playing → onProgress(currentTime, duration) every second (YouTube's IFrame Player API)
 *
 *   <YouTubePlayer videoId={video.youtube_video_id} title={lesson.title} poster={video.poster_url} />
 */
export function YouTubePlayer({
    videoId,
    title,
    poster,
    startPlaying = false,
    className,
    onProgress,
}: YouTubePlayerProps) {
    const [isStarted, setIsStarted] = useState(startPlaying);
    const [hasError, setHasError] = useState(false);
    const playerBoxRef = useRef<HTMLDivElement>(null);

    // the latest onProgress, read by the timer (the player is not made again when the parent re-renders)
    const onProgressRef = useRef(onProgress);
    useEffect(() => {
        onProgressRef.current = onProgress;
    }, [onProgress]);

    // 2- make YouTube's player inside our box (an external system → useEffect), destroy it when leaving
    useEffect(() => {
        if (!isStarted || !playerBoxRef.current) return;

        const box = playerBoxRef.current;
        let isCancelled = false;
        let timer: ReturnType<typeof setInterval> | undefined;
        let destroyPlayer = () => {};

        loadYouTubeIframeApi()
            .then((YT) => {
                if (isCancelled) return;

                // YouTube replaces this element with its <iframe>
                const target = document.createElement("div");
                box.appendChild(target);

                const player = new YT.Player(target, {
                    videoId,
                    host: "https://www.youtube-nocookie.com",
                    playerVars: { autoplay: 1, rel: 0, playsinline: 1 },
                    events: {
                        // 3- playing → report the time every second | paused / ended → stop reporting
                        onStateChange: (event) => {
                            clearInterval(timer);
                            if (event.data !== YT.PlayerState.PLAYING) return;
                            timer = setInterval(() => {
                                onProgressRef.current?.(player.getCurrentTime(), player.getDuration());
                            }, PROGRESS_EVERY);
                        },
                    },
                });
                destroyPlayer = () => player.destroy();
            })
            .catch(() => {
                if (!isCancelled) setHasError(true);
            });

        return () => {
            isCancelled = true;
            clearInterval(timer);
            destroyPlayer();
            box.replaceChildren();
        };
    }, [isStarted, videoId]);

    const boxClassName = cn("relative aspect-video w-full overflow-hidden rounded-xl bg-black", className);

    if (hasError) {
        return (
            <div className={cn(boxClassName, "flex items-center justify-center p-4 text-center text-sm text-white/80")}>
                The video player couldn&apos;t load. Check your connection and refresh the page.
            </div>
        );
    }

    // 1- the poster + play button
    if (!isStarted) {
        return (
            <button
                type="button"
                className={cn(boxClassName, "group cursor-pointer")}
                aria-label={`Play the video: ${title}`}
                onClick={() => setIsStarted(true)}
            >
                <Image
                    src={poster ?? getYouTubeThumbnailUrl(videoId)}
                    alt=""
                    fill
                    sizes="(max-width: 1024px) 100vw, 900px"
                    className="object-cover"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/40">
                    <span className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform group-hover:scale-110">
                        <Play className="size-7 translate-x-0.5 fill-current" />
                    </span>
                </span>
            </button>
        );
    }

    // 2- YouTube's player fills this box ([&_iframe] = the iframe YouTube puts inside)
    return <div ref={playerBoxRef} title={title} className={cn(boxClassName, "[&_iframe]:size-full")} />;
}

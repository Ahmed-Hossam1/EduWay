"use client";

import Image from "next/image";
import { AlertTriangle, Loader2, Play, Video } from "lucide-react";
import { cn } from "@/lib/utils";
import { VideoStatus } from "@/features/courses/types";

type VideoStatusBoxProps = {
    title: string; // for the screen reader ("Watch the video of ...")
    status: VideoStatus | null; // null = no video
    thumbnail: string | null; // our poster, or YouTube's picture of the video
    isUploading: boolean;
    uploadProgress: number; // 0 → 100
    uploadPreviewUrl: string | null; // the picked file, shown under the progress while it uploads
    onWatch: () => void; // "ready" + click → open the video
    className?: string;
};

/**
 * The 16:9 box of a video in the course builder (a lesson video, the course preview):
 *   uploading  → the picked file + a dark layer that fades out with the REAL progress + the %
 *   ready      → the picture + ▶ (click → onWatch)
 *   processing → a blurred picture + "Preparing the stream..." (YouTube is processing the video)
 *   failed     → a warning icon | no video → a video icon
 */
export function VideoStatusBox({
    title,
    status,
    thumbnail,
    isUploading,
    uploadProgress,
    uploadPreviewUrl,
    onWatch,
    className,
}: VideoStatusBoxProps) {
    return (
        <div
            className={cn(
                "relative flex aspect-video w-full shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-muted text-muted-foreground",
                className,
            )}
        >
            {isUploading ? (
                <>
                    {/* the picked file under the progress layer */}
                    {uploadPreviewUrl ? (
                        <video src={uploadPreviewUrl} className="size-full object-cover" muted playsInline />
                    ) : thumbnail ? (
                        <Image src={thumbnail} alt="" fill sizes="224px" className="object-cover" />
                    ) : (
                        <Video className="size-8 text-muted-foreground/40" />
                    )}

                    {/* the dark layer fades out as the upload goes: opacity = 0.8 × (1 - progress / 100) */}
                    <div
                        style={{ opacity: 0.8 * (1 - uploadProgress / 100) }}
                        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-black px-3 text-center text-white transition-opacity duration-200 ease-out"
                    >
                        <Loader2 className="size-5 animate-spin" />
                        <span className="text-sm font-bold tracking-tight">{uploadProgress}%</span>
                        <span className="text-[11px] font-medium text-white/90">
                            {uploadProgress === 100 ? "Finalizing upload..." : "Uploading video..."}
                        </span>
                    </div>

                    {/* the progress bar at the bottom */}
                    <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
                        <div
                            className="h-full bg-primary transition-all duration-150 ease-out"
                            style={{ width: `${uploadProgress}%` }}
                        />
                    </div>
                </>
            ) : status === "ready" && thumbnail ? (
                <button
                    type="button"
                    className="group absolute inset-0 cursor-pointer"
                    aria-label={`Watch the video of ${title}`}
                    onClick={onWatch}
                >
                    <Image src={thumbnail} alt="" fill sizes="224px" className="object-cover" />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors group-hover:bg-black/40">
                        <Play className="size-8 fill-white text-white" />
                    </span>
                </button>
            ) : status === "processing" ? (
                <>
                    {/* a blurred picture of the video behind (our poster, or YouTube's picture) */}
                    {thumbnail && (
                        <Image src={thumbnail} alt="" fill sizes="224px" className="scale-110 object-cover blur-sm" />
                    )}
                    <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/60 px-3 text-center text-white">
                        <Loader2 className="size-6 animate-spin" />
                        <span className="text-xs font-medium">Preparing the stream...</span>
                    </span>
                    {/* a moving bar at the bottom → "still working" */}
                    <span className="absolute inset-x-0 bottom-0 h-1 animate-pulse bg-primary" />
                </>
            ) : status === "failed" ? (
                <AlertTriangle className="size-6 text-destructive" />
            ) : (
                <Video className="size-6" />
            )}
        </div>
    );
}

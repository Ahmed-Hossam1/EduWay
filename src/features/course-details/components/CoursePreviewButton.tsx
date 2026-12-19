"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { YouTubePlayer } from "@/components/shared/YouTubePlayer";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

type CoursePreviewButtonProps = {
    videoId: string; // the preview video on YouTube (only when it is "ready")
    courseTitle: string;
};

/**
 * "Preview this course" on the course image (course page): click → the preview video in a window.
 * It covers the image (absolute inset-0) → the parent box must be "relative".
 */
export function CoursePreviewButton({ videoId, courseTitle }: CoursePreviewButtonProps) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <button
                type="button"
                className="group absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-3 bg-black/30 transition-colors hover:bg-black/45"
                onClick={() => setIsOpen(true)}
            >
                <span className="flex size-16 items-center justify-center rounded-full bg-white text-primary shadow-lg transition-transform group-hover:scale-110">
                    <Play className="size-7 translate-x-0.5 fill-current" />
                </span>
                <span className="text-sm font-semibold text-white drop-shadow">Preview this course</span>
            </button>

            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent className="p-0 sm:max-w-3xl">
                    <DialogTitle className="sr-only">{courseTitle} — preview</DialogTitle>
                    {isOpen && <YouTubePlayer videoId={videoId} title={courseTitle} startPlaying />}
                </DialogContent>
            </Dialog>
        </>
    );
}

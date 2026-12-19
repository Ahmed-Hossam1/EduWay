"use client";

import { useState, useRef, ChangeEvent } from "react";
import { toast } from "sonner";
import { RefreshCw, Trash2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { YouTubePlayer } from "@/components/shared/YouTubePlayer";
import { getYouTubeThumbnailUrl } from "@/lib/youtube/urls";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { formatVideoDuration } from "@/features/courses/utils/format";
import { LESSON_VIDEO_FORMATS, MAX_VIDEO_SIZE } from "../../constants";
import { useVideoStatusPolling } from "../../hooks/useVideoStatusPolling";
import { useRemoveLessonVideo } from "../../hooks/useRemoveLessonVideo";
import { useUploadLessonVideo } from "../../hooks/useUploadLessonVideo";
import { getLessonVideoStatusService } from "../../services/curriculum";
import { CurriculumLesson } from "../../types";
import { getVideoFileError } from "../../utils";
import { VideoStatusBox } from "../video/VideoStatusBox";
import { LessonPoster } from "./LessonPoster";

type LessonVideoProps = {
    lesson: CurriculumLesson;
};

/**
 * The video box under a lesson:
 *   no video   → an empty box + "Upload video"
 *   uploading  → dark overlay fades out based on real upload progress + percentage label (YouTube, resumable)
 *   processing → "Preparing for streaming..." (YouTube processes the video; we check every 5 seconds)
 *   failed     → "YouTube couldn't prepare it" (the teacher uploads it again)
 *   ready      → the preview (click → the YouTube video in a window) + its length + "Replace" / "Remove"
 */
export function LessonVideo({ lesson }: LessonVideoProps) {
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [previewOpen, setPreviewOpen] = useState(false);
    const { mutate: removeLessonVideo, isPending: isRemoving } = useRemoveLessonVideo();

    // the resumable YouTube upload (pieces, real progress, continues after a refresh / lost internet)
    const { upload, cancel, progress: uploadProgress, isUploading, isSaving } = useUploadLessonVideo(lesson.id);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [uploadPreviewUrl, setUploadPreviewUrl] = useState<string | null>(null);

    // while "processing": asks the server every 5 seconds, the page reloads when it is ready / failed
    useVideoStatusPolling({
        queryKey: ["lesson-video-status", lesson.id],
        status: lesson.video_status,
        getStatus: () => getLessonVideoStatusService(lesson.id),
    });

    const status = lesson.video_status; // null = no video
    const isProcessing = status === "processing"; // YouTube is preparing it → Replace / Remove wait
    const videoId = lesson.youtube_video_id; // null = no video
    // our poster, or YouTube's picture of the video (null = no video yet)
    const thumbnail = lesson.poster_url ?? (videoId ? getYouTubeThumbnailUrl(videoId) : null);

    // the words under "Lesson video"
    let subtitle = `${LESSON_VIDEO_FORMATS.join(", ").toUpperCase()} — up to ${MAX_VIDEO_SIZE / 1_000_000_000} GB`;
    if (isUploading) subtitle = `Uploading: ${uploadProgress}%`;
    else if (status === "ready") subtitle = `Length: ${formatVideoDuration(lesson.duration_seconds)}`;
    else if (status === "processing") subtitle = "Preparing for streaming... This can take a few minutes.";
    else if (status === "failed") subtitle = "YouTube couldn't prepare this video. Please upload it again.";

    // the file picker → quick checks here (the server checks again) → the upload
    const handleFileSelect = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = ""; // the same file can be picked again (e.g. to continue a stopped upload)
        if (!file) return;

        const fileError = getVideoFileError(file);
        if (fileError) {
            toast.error(fileError);
            return;
        }

        // a local preview of the picked file under the progress overlay
        const objectUrl = URL.createObjectURL(file);
        setUploadPreviewUrl(objectUrl);
        await upload(file);
        URL.revokeObjectURL(objectUrl);
        setUploadPreviewUrl(null);
    };

    return (
        <div className="mt-2 flex flex-col gap-3 rounded-lg border border-border bg-muted/40 p-3 sm:ml-9 sm:flex-row sm:items-center">
            {/* 1- the box: preview / uploading / preparing / failed / empty */}
            <VideoStatusBox
                title={lesson.title}
                status={status}
                thumbnail={thumbnail}
                isUploading={isUploading}
                uploadProgress={uploadProgress}
                uploadPreviewUrl={uploadPreviewUrl}
                onWatch={() => setPreviewOpen(true)}
                className="sm:w-56"
            />

            {/* 2- what it is + its buttons */}
            <div className="min-w-0 flex-1 space-y-2">
                <div>
                    <p className="text-sm font-semibold">{status ? "Lesson video" : "No video yet"}</p>
                    <p className={status === "failed" ? "text-xs text-destructive" : "text-xs text-muted-foreground"}>
                        {subtitle}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {/* Hidden file input triggered by the button */}
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept={LESSON_VIDEO_FORMATS.map((format) => `.${format}`).join(",")}
                        className="hidden"
                        onChange={handleFileSelect}
                    />

                    <Button
                        type="button"
                        variant={status ? "outline" : "default"}
                        size="sm"
                        disabled={isProcessing || isSaving}
                        isLoading={isUploading || isSaving}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        {isUploading ? (
                            `Uploading (${uploadProgress}%)`
                        ) : isSaving ? (
                            "Saving..."
                        ) : status ? (
                            <>
                                <RefreshCw />
                                Replace video
                            </>
                        ) : (
                            <>
                                <Upload />
                                Upload video
                            </>
                        )}
                    </Button>

                    {isUploading && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={cancel}
                            className="gap-1 text-xs text-muted-foreground hover:text-destructive"
                        >
                            <X className="size-3.5" />
                            Cancel
                        </Button>
                    )}

                    {status && !isUploading && (
                        <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            disabled={isProcessing}
                            onClick={() => setConfirmOpen(true)}
                        >
                            <Trash2 />
                            Remove video
                        </Button>
                    )}
                </div>

                {/* the poster belongs to the video → only when there is a video (it waits while "processing") */}
                {(status === "processing" || status === "ready") && <LessonPoster lesson={lesson} />}
            </div>

            {/* the preview: the same YouTube player as the students (it starts playing right away) */}
            {status === "ready" && videoId && (
                <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
                    <DialogContent className="p-0 sm:max-w-3xl">
                        <DialogTitle className="sr-only">{lesson.title}</DialogTitle>
                        {previewOpen && <YouTubePlayer videoId={videoId} title={lesson.title} startPlaying />}
                    </DialogContent>
                </Dialog>
            )}

            <ConfirmDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                title="Remove this video?"
                description={`The video of "${lesson.title}" will be deleted. The lesson stays, you can upload another video later.`}
                confirmLabel="Remove video"
                destructive
                isPending={isRemoving}
                onConfirm={() => removeLessonVideo(lesson.id, { onSuccess: () => setConfirmOpen(false) })}
            />
        </div>
    );
}

"use client";

import { ChangeEvent, useRef, useState } from "react";
import { toast } from "sonner";
import { RefreshCw, Trash2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { YouTubePlayer } from "@/components/shared/YouTubePlayer";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { getYouTubeThumbnailUrl } from "@/lib/youtube/urls";
import { LESSON_VIDEO_FORMATS } from "../../constants";
import { useRemoveCoursePreview } from "../../hooks/useRemoveCoursePreview";
import { useUploadCoursePreview } from "../../hooks/useUploadCoursePreview";
import { useVideoStatusPolling } from "../../hooks/useVideoStatusPolling";
import { getCoursePreviewStatusService } from "../../services/coursePreview";
import { CourseForEdit } from "../../types";
import { getVideoFileError } from "../../utils";
import { VideoStatusBox } from "../video/VideoStatusBox";

type CoursePreviewVideoProps = {
    courseId: string;
    courseTitle: string;
    previewVideo: CourseForEdit["preview_video"]; // null = no preview yet
};

/**
 * The course preview video (Details tab, under the course image): the short video visitors watch
 * on the course page before they buy. Saved on its own (not with the "Save" button of the form):
 * the same steps as a lesson video — resumable upload to YouTube → "Preparing the stream..." → ▶.
 */
export function CoursePreviewVideo({ courseId, courseTitle, previewVideo }: CoursePreviewVideoProps) {
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [watchOpen, setWatchOpen] = useState(false);
    const [uploadPreviewUrl, setUploadPreviewUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const { upload, cancel, progress, isUploading, isSaving } = useUploadCoursePreview(courseId);
    const { mutate: removeCoursePreview, isPending: isRemoving } = useRemoveCoursePreview();

    const status = previewVideo?.status ?? null; // null = no preview
    const videoId = previewVideo?.youtube_video_id ?? null;
    const isProcessing = status === "processing"; // YouTube is preparing it → Replace / Remove wait

    // while "processing": asks the server every 5 seconds, the page reloads when it is ready / failed
    useVideoStatusPolling({
        queryKey: ["course-preview-status", courseId],
        status,
        getStatus: () => getCoursePreviewStatusService(courseId),
    });

    // the words under the box
    let subtitle = "Optional. Visitors watch it on the course page before they enroll.";
    if (isUploading) subtitle = `Uploading: ${progress}%`;
    else if (status === "ready") subtitle = "Ready. Visitors can watch it on the course page.";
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

        const objectUrl = URL.createObjectURL(file);
        setUploadPreviewUrl(objectUrl);
        await upload(file);
        URL.revokeObjectURL(objectUrl);
        setUploadPreviewUrl(null);
    };

    return (
        <Field>
            <FieldLabel>Preview video</FieldLabel>
            <FieldDescription>{subtitle}</FieldDescription>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <VideoStatusBox
                    title={courseTitle}
                    status={status}
                    thumbnail={videoId ? getYouTubeThumbnailUrl(videoId) : null}
                    isUploading={isUploading}
                    uploadProgress={progress}
                    uploadPreviewUrl={uploadPreviewUrl}
                    onWatch={() => setWatchOpen(true)}
                    className="sm:w-64"
                />

                <div className="flex flex-wrap items-center gap-2">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept={LESSON_VIDEO_FORMATS.map((format) => `.${format}`).join(",")}
                        className="hidden"
                        onChange={handleFileSelect}
                    />

                    <Button
                        type="button"
                        variant="outline"
                        disabled={isProcessing || isSaving}
                        isLoading={isUploading || isSaving}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        {isUploading ? (
                            `Uploading (${progress}%)`
                        ) : isSaving ? (
                            "Saving..."
                        ) : status ? (
                            <>
                                <RefreshCw />
                                Replace preview
                            </>
                        ) : (
                            <>
                                <Upload />
                                Upload preview
                            </>
                        )}
                    </Button>

                    {isUploading && (
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={cancel}
                            className="gap-1 text-muted-foreground hover:text-destructive"
                        >
                            <X />
                            Cancel
                        </Button>
                    )}

                    {status && !isUploading && (
                        <Button
                            type="button"
                            variant="destructive"
                            disabled={isProcessing}
                            onClick={() => setConfirmOpen(true)}
                        >
                            <Trash2 />
                            Remove
                        </Button>
                    )}
                </div>
            </div>

            {/* watch it: the same YouTube player as the course page (it starts right away) */}
            {status === "ready" && videoId && (
                <Dialog open={watchOpen} onOpenChange={setWatchOpen}>
                    <DialogContent className="p-0 sm:max-w-3xl">
                        <DialogTitle className="sr-only">{courseTitle} — preview</DialogTitle>
                        {watchOpen && <YouTubePlayer videoId={videoId} title={courseTitle} startPlaying />}
                    </DialogContent>
                </Dialog>
            )}

            <ConfirmDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                title="Remove the preview video?"
                description="Visitors won't see a preview on the course page. You can upload another one later."
                confirmLabel="Remove preview"
                destructive
                isPending={isRemoving}
                onConfirm={() => removeCoursePreview(courseId, { onSuccess: () => setConfirmOpen(false) })}
            />
        </Field>
    );
}

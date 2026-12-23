"use client";

import { ImageMinus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImageUploadButton } from "@/features/images/components/ImageUploadButton";
import { useRemoveLessonPoster } from "../../hooks/useRemoveLessonPoster";
import { useSaveLessonPoster } from "../../hooks/useSaveLessonPoster";
import { CurriculumLesson } from "../../types";

type LessonPosterProps = {
    lesson: CurriculumLesson;
};

/**
 * The poster buttons under the video buttons (only when the lesson has a video):
 *   video processing → the buttons are disabled: "Waiting for the stream..."
 *   no poster        → "Upload poster" (the student sees a frame of the video before playing)
 *   a poster         → "Replace poster" + "Remove poster"
 *
 * The picked picture is compressed in the browser, then PUT /api/lessons/:id/poster uploads + saves it.
 */
export function LessonPoster({ lesson }: LessonPosterProps) {
    const { mutate: saveLessonPoster, isPending: isSaving } = useSaveLessonPoster();
    const { mutate: removeLessonPoster, isPending: isRemoving } = useRemoveLessonPoster();

    const hasPoster = !!lesson.poster_url;
    const isProcessing = lesson.video_status === "processing"; // wait until the stream is ready

    // the words on the upload button
    let uploadLabel = hasPoster ? "Replace poster" : "Upload poster";
    if (isProcessing) uploadLabel = "Waiting for the stream...";

    return (
        <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted-foreground">Poster:</span>

            <ImageUploadButton
                label={uploadLabel}
                isUploading={isSaving}
                disabled={isProcessing}
                onPick={(file) => saveLessonPoster({ lessonId: lesson.id, file })}
            />

            {hasPoster && (
                <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    disabled={isProcessing}
                    isLoading={isRemoving}
                    onClick={() => removeLessonPoster(lesson.id)}
                >
                    {isRemoving ? (
                        "Removing..."
                    ) : (
                        <>
                            <ImageMinus />
                            Remove poster
                        </>
                    )}
                </Button>
            )}
        </div>
    );
}

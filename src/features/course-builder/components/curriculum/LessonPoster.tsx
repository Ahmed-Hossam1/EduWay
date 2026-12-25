"use client";

import { useState } from "react";
import Image from "next/image";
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
 *   no poster        → "Choose poster" (the student sees a frame of the video before playing)
 *   a poster         → "Change poster" + "Remove poster"
 *   a picked picture → its preview + "Save poster" / "Cancel"
 *
 * Picking sends no request. "Save poster" → compress in the browser → PUT /api/lessons/:id/poster (upload + save).
 */
export function LessonPoster({ lesson }: LessonPosterProps) {
    const { mutate: saveLessonPoster, isPending: isSaving } = useSaveLessonPoster();
    const { mutate: removeLessonPoster, isPending: isRemoving } = useRemoveLessonPoster();

    // the picture the teacher picked but didn't save yet (previewUrl = a temporary link of this browser tab)
    const [picked, setPicked] = useState<{ file: File; previewUrl: string } | null>(null);

    const hasPoster = !!lesson.poster_url;
    const isProcessing = lesson.video_status === "processing"; // wait until the stream is ready

    // the words on the upload button
    let uploadLabel = hasPoster ? "Change poster" : "Choose poster";
    if (isProcessing) uploadLabel = "Waiting for the stream...";

    const pickPoster = (file: File) => setPicked({ file, previewUrl: URL.createObjectURL(file) });

    // "Cancel", or saved → forget the picked picture + free its memory
    const closePreview = () => {
        if (picked) URL.revokeObjectURL(picked.previewUrl);
        setPicked(null);
    };

    // 1- a picture is picked → the preview + "Save poster" / "Cancel" (nothing is uploaded yet)
    if (picked) {
        return (
            <div className="space-y-2">
                <p className="text-xs text-muted-foreground">Poster preview (not saved yet)</p>
                <div className="relative aspect-video w-full overflow-hidden rounded-md border border-border bg-muted sm:w-56">
                    <Image src={picked.previewUrl} alt="Poster preview" fill sizes="224px" className="object-cover" />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <Button
                        type="button"
                        size="sm"
                        isLoading={isSaving}
                        disabled={isProcessing}
                        onClick={() =>
                            saveLessonPoster({ lessonId: lesson.id, file: picked.file }, { onSuccess: closePreview })
                        }
                    >
                        {isSaving ? "Saving..." : "Save poster"}
                    </Button>
                    <Button type="button" variant="ghost" size="sm" disabled={isSaving} onClick={closePreview}>
                        Cancel
                    </Button>
                </div>
            </div>
        );
    }

    // 2- the normal buttons
    return (
        <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted-foreground">Poster:</span>

            <ImageUploadButton label={uploadLabel} disabled={isProcessing} onPick={pickPoster} />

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

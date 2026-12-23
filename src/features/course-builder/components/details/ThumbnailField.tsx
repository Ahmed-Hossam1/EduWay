"use client";

import { useController } from "react-hook-form";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { COURSE_IMAGE_MAX_WIDTH } from "@/constants/images";
import { CourseThumbnail } from "@/features/courses/components/CourseThumbnail";
import { ImageUploadButton } from "@/features/images/components/ImageUploadButton";
import { useUploadImage } from "@/features/images/hooks/useUploadImage";
import { CourseDetailsValues } from "../../schemas/courseDetailsSchema";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";

// The course image: compressed + uploaded to Supabase Storage right away, its link is saved with the form
export function ThumbnailField() {
    const { field, fieldState } = useController<CourseDetailsValues, "thumbnailUrl">({ name: "thumbnailUrl" });
    const imageUrl = field.value;

    const { mutate: uploadImage, isPending: isUploading } = useUploadImage({
        folder: "courses",
        maxWidth: COURSE_IMAGE_MAX_WIDTH,
        onUploaded: (url) => field.onChange(url),
    });

    return (
        <Field>
            <FieldLabel>Course image</FieldLabel>
            <FieldDescription>The image on the course card and the course page. A wide image looks best (16:10).</FieldDescription>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                {/* the preview (a gray box with an icon when there is no image yet) */}
                <div className="relative aspect-16/10 w-full overflow-hidden rounded-xl border border-dashed border-border bg-muted sm:w-64">
                    <CourseThumbnail src={imageUrl || null} alt="Course image" sizes="256px" iconClassName="size-8" />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <ImageUploadButton
                        label={imageUrl ? "Change image" : "Upload image"}
                        isUploading={isUploading}
                        onPick={(file) => uploadImage(file)}
                    />

                    {imageUrl && (
                        <Button
                            type="button"
                            variant="ghost"
                            disabled={isUploading}
                            onClick={() => field.onChange("")}
                            className="text-muted-foreground hover:text-destructive"
                        >
                            <X />
                            Remove
                        </Button>
                    )}
                </div>
            </div>

            <FieldError errors={[fieldState.error]} />
        </Field>
    );
}

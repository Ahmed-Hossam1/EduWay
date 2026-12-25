"use client";

import { useController } from "react-hook-form";
import { CourseThumbnail } from "@/features/courses/components/CourseThumbnail";
import { ImagePicker } from "@/features/images/components/ImagePicker";
import { CourseDetailsValues } from "../../schemas/courseDetailsSchema";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";

type ThumbnailFieldProps = {
    disabled?: boolean; // true while the form is saving
};

// The course image: a picked image is shown right away (a temporary link in the form), uploaded on "Save"
export function ThumbnailField({ disabled }: ThumbnailFieldProps) {
    const { field, fieldState } = useController<CourseDetailsValues, "thumbnailUrl">({ name: "thumbnailUrl" });
    const imageUrl = field.value;

    return (
        <Field>
            <FieldLabel>Course image</FieldLabel>
            <FieldDescription>The image on the course card and the course page. A wide image looks best (16:10).</FieldDescription>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                {/* the preview (a gray box with an icon when there is no image yet) */}
                <div className="relative aspect-16/10 w-full overflow-hidden rounded-xl border border-dashed border-border bg-muted sm:w-64">
                    <CourseThumbnail src={imageUrl || null} alt="Course image" sizes="256px" iconClassName="size-8" />
                </div>

                <ImagePicker value={imageUrl} onChange={field.onChange} disabled={disabled} />
            </div>

            <FieldError errors={[fieldState.error]} />
        </Field>
    );
}

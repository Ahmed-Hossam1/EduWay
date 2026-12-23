"use client";

import { ChangeEvent, useRef } from "react";
import { ImagePlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { IMAGE_MIME_TYPES } from "@/constants/images";

type ImageUploadButtonProps = {
    label: string; // "Upload image" / "Change image"
    isUploading: boolean;
    disabled?: boolean;
    onPick: (file: File) => void; // the picked image (not compressed yet: the upload hook does it)
};

// The button that opens the file picker. It only picks: the parent uploads (useUploadImage / useSaveLessonPoster)
export function ImageUploadButton({ label, isUploading, disabled, onPick }: ImageUploadButtonProps) {
    const inputRef = useRef<HTMLInputElement>(null);

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = ""; // the same file can be picked again
        if (!file) return;

        // "accept" is only a filter: the user can still choose "All files"
        if (!IMAGE_MIME_TYPES.includes(file.type)) {
            toast.error("Please choose a JPG, PNG or WebP image");
            return;
        }
        onPick(file);
    };

    return (
        <>
            <input
                ref={inputRef}
                type="file"
                accept={IMAGE_MIME_TYPES.join(",")}
                className="hidden"
                aria-label={label}
                onChange={handleChange}
            />
            <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={disabled}
                isLoading={isUploading}
                onClick={() => inputRef.current?.click()}
            >
                {isUploading ? (
                    "Uploading..."
                ) : (
                    <>
                        <ImagePlus />
                        {label}
                    </>
                )}
            </Button>
        </>
    );
}

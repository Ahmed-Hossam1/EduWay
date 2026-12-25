"use client";

import { ChangeEvent, useRef } from "react";
import { ImagePlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { IMAGE_MIME_TYPES } from "@/constants/images";

type ImageUploadButtonProps = {
    label: string; // "Choose image" / "Change image"
    disabled?: boolean;
    onPick: (file: File) => void; // the picked image (not compressed, not uploaded)
};

// The button that opens the file picker. It only picks → no loading here, the image is uploaded on save
export function ImageUploadButton({ label, disabled, onPick }: ImageUploadButtonProps) {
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
                onClick={() => inputRef.current?.click()}
            >
                <ImagePlus />
                {label}
            </Button>
        </>
    );
}

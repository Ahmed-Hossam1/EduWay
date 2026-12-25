"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isPickedImage } from "../utils/isPickedImage";
import { releasePickedImage } from "../utils/uploadPickedImage";
import { ImageUploadButton } from "./ImageUploadButton";

type ImagePickerProps = {
    value: string; // the image link in the form ("" = no image)
    onChange: (url: string) => void;
    disabled?: boolean; // true while the form is saving
};

/**
 * "Choose image" / "Change image" + "Remove" of a form field. It sends NO request:
 * a picked image becomes a temporary link in the form (the page shows it right away),
 * and it is uploaded when the form is saved (uploadPickedImage).
 *
 *   <ImagePicker value={field.value} onChange={field.onChange} disabled={isSaving} />
 */
export function ImagePicker({ value, onChange, disabled }: ImagePickerProps) {
    // the new link replaces the old one in the SAME place (the form) → there is never an old image to hide it
    const changeImage = (url: string) => {
        releasePickedImage(value);
        onChange(url);
    };

    return (
        <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
                <ImageUploadButton
                    label={value ? "Change image" : "Choose image"}
                    disabled={disabled}
                    onPick={(file) => changeImage(URL.createObjectURL(file))}
                />

                {value && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={disabled}
                        onClick={() => changeImage("")}
                        className="text-muted-foreground hover:text-destructive"
                    >
                        <X />
                        Remove
                    </Button>
                )}
            </div>

            {isPickedImage(value) && (
                <p className="text-xs text-muted-foreground">Preview only. The image is uploaded when you save.</p>
            )}
        </div>
    );
}

"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Camera, User, X } from "lucide-react";
import { AVATAR_MAX_WIDTH } from "@/constants/images";
import { ImageUploadButton } from "@/features/images/components/ImageUploadButton";
import { useUploadImage } from "@/features/images/hooks/useUploadImage";
import { useController } from "react-hook-form";
import { OnboardingFormValues } from "../../schemas/onboardingSchema";
import { FieldError } from "../../components/FieldError";
import { file } from "zod";
import { useState } from "react";

interface ProfilePhotoUploadProps {
    className?: string;
}

// needs to complete the temp Image
export function ProfilePhotoUpload({ className }: ProfilePhotoUploadProps) {
    // field.value = the photo link ("" = no photo). Starts with the Google / GitHub photo if he has one.
    const { field, fieldState } = useController<OnboardingFormValues, "avatarUrl">({ name: "avatarUrl" });
    const [tempImage, setTempImage] = useState<string | null>(null)
    const photoUrl = field.value ? field.value : tempImage;

    // compress (400px, WebP) → upload → the link goes to the form
    const { mutate: uploadImage, isPending: isUploading } = useUploadImage({
        folder: "avatars",
        maxWidth: AVATAR_MAX_WIDTH,
        onUploaded: (url) => field.onChange(url),
    });

    return (
        <div className={cn("space-y-3", className)}>
            <div>
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground select-none">
                    Profile Photo
                </label>
                <p className="text-xs text-muted-foreground mt-0.5">
                    Upload a friendly, professional photo for your instructor profile.
                </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 rounded-2xl border border-border bg-card/60 p-5 transition-all hover:border-primary/30">
                {/* Avatar Display */}
                <div className="relative group shrink-0">
                    <Avatar className="size-24 rounded-full border-2 border-border/80 shadow-inner ring-4 ring-primary/5">
                        {photoUrl && <AvatarImage src={photoUrl} alt="Teacher profile photo" />}
                        <AvatarFallback className="bg-muted text-muted-foreground">
                            <User className="size-10 stroke-[1.5]" />
                        </AvatarFallback>
                    </Avatar>

                    <span
                        aria-hidden="true"
                        className="absolute bottom-0 right-0 flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground shadow ring-2 ring-background"
                    >
                        <Camera className="size-4" />
                    </span>
                </div>

                {/* Upload Controls & Guidelines */}
                <div className="flex flex-1 flex-col items-center sm:items-start text-center sm:text-left gap-2.5">
                    <div>
                        <h4 className="text-sm font-semibold text-foreground">Instructor Headshot</h4>
                        <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">
                            Clear portrait photo with good lighting. Students connect faster when they can see who is
                            teaching.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                        <ImageUploadButton
                            label={photoUrl ? "Change image" : "Upload image"}
                            isUploading={isUploading}
                            // onPick={(file) => uploadImage(file)}

                            onPick={(file) => {
                                const url = URL.createObjectURL(file)
                                console.log("from pick button",url)
                                setTempImage(url)
                            }}
                        />

                        {photoUrl && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                disabled={isUploading}
                                onClick={() => {
                                    field.onChange("")
                                    setTempImage("")
                                }}
                                className="gap-1.5 text-xs text-muted-foreground hover:text-destructive"
                            >
                                <X className="size-3.5" />
                                Remove
                            </Button>
                        )}
                    </div>

                    <p className="text-[11px] text-muted-foreground/75">Supported formats: JPG, PNG, WebP</p>

                    <FieldError message={fieldState.error?.message} />
                </div>
            </div>
        </div>
    );
}

"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Camera, User } from "lucide-react";
import { ImagePicker } from "@/features/images/components/ImagePicker";
import { useController } from "react-hook-form";
import { TeacherProfileValues } from "../schemas/teacherProfileSchema";

type ProfileAvatarFieldProps = {
    disabled?: boolean; // true while the profile is saving
};

export function ProfileAvatarField({ disabled }: ProfileAvatarFieldProps) {
    const { field, fieldState } = useController<TeacherProfileValues, "avatarUrl">({ name: "avatarUrl" });
    // a picked photo is a temporary link in the SAME field → shown right away, uploaded on "Save profile"
    const photoUrl = field.value;

    return (
        <div className="space-y-3">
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
                        {photoUrl && <AvatarImage src={photoUrl} alt="Profile photo" />}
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

                {/* Upload Controls */}
                <div className="flex flex-1 flex-col items-center sm:items-start text-center sm:text-left gap-2.5">
                    <div>
                        <h4 className="text-sm font-semibold text-foreground">Instructor Headshot</h4>
                        <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">
                            Clear portrait photo with good lighting. Students connect faster when they can see who is
                            teaching.
                        </p>
                    </div>

                    <ImagePicker value={photoUrl} onChange={field.onChange} disabled={disabled} />

                    <p className="text-[11px] text-muted-foreground/75">Supported formats: JPG, PNG, WebP</p>

                    {fieldState.error?.message && (
                        <p className="text-xs text-destructive">{fieldState.error.message}</p>
                    )}
                </div>
            </div>
        </div>
    );
}

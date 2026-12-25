"use client";

import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TeacherFormFields } from "@/features/auth/onboarding/components/TeacherFormFields";
import { stepOneFields } from "@/features/auth/onboarding/step-one/data/stepOneInputs";
import { CertificationsSection } from "@/features/auth/onboarding/step-two/components/CertificationsSection";
import { ExperienceSelector } from "@/features/auth/onboarding/step-two/components/ExperienceSelector";
import { LanguagesSelector } from "@/features/auth/onboarding/step-two/components/LanguagesSelector";
import { SkillsSelector } from "@/features/auth/onboarding/step-two/components/SkillsSelector";
import { backgroundFields } from "@/features/auth/onboarding/step-two/data/backgroundFields";
import { ProfilePhotoUpload } from "@/features/auth/onboarding/step-three/components/ProfilePhotoUpload";
import { socialLinksFields } from "@/features/auth/onboarding/step-three/data/socialLinksData";
import { getTeacherDefaults } from "@/features/auth/onboarding/utils/getTeacherDefaults";
import { teacherProfileSchema, TeacherProfileValues } from "./schemas/teacherProfileSchema";
import { useUpdateTeacherProfile } from "./hooks/useUpdateTeacherProfile";
import { TeacherFullProfile } from "./types";

type TeacherProfileFormProps = { profile: TeacherFullProfile };

// The same inputs, rules and first values as the onboarding steps, in one page
export function TeacherProfileForm({ profile }: TeacherProfileFormProps) {
    const { mutate: saveProfile, isPending } = useUpdateTeacherProfile();

    const form = useForm<TeacherProfileValues>({
        resolver: zodResolver(teacherProfileSchema),
        defaultValues: {
            // name + photo come from profiles, the rest from instructor_profiles
            firstName: profile.first_name ?? "",
            lastName: profile.last_name ?? "",
            avatarUrl: profile.avatar_url ?? "",
            ...getTeacherDefaults(profile),
        },
    });

    const { handleSubmit, formState } = form;

    const onSubmit = (values: TeacherProfileValues) => {
        // saved → these values are the new "saved" state (with the real photo link, not the temporary one)
        saveProfile(values, { onSuccess: (savedValues) => form.reset(savedValues) });
    };

    return (
        <FormProvider {...form}>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Card 1 – Photo + personal information */}
                <Card className="rounded-2xl">
                    <CardHeader>
                        <CardTitle className="text-base font-bold">Personal information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <ProfilePhotoUpload disabled={isPending} />
                        <TeacherFormFields fields={stepOneFields} />
                    </CardContent>
                </Card>

                {/* Card 2 – Teaching information */}
                <Card className="rounded-2xl">
                    <CardHeader>
                        <CardTitle className="text-base font-bold">Teaching information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <ExperienceSelector />
                        <SkillsSelector />
                        <LanguagesSelector />
                        <TeacherFormFields fields={backgroundFields} />
                        <CertificationsSection />
                    </CardContent>
                </Card>

                {/* Card 3 – Social & professional links */}
                <Card className="rounded-2xl">
                    <CardHeader>
                        <CardTitle className="text-base font-bold">Social &amp; professional links</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <TeacherFormFields fields={socialLinksFields} />
                    </CardContent>
                </Card>

                {/* Sticky Save Bar */}
                <div className="sticky bottom-0 z-10 -mx-1 flex items-center justify-end gap-3 border-t border-border bg-background/95 px-1 py-3 backdrop-blur">
                    {formState.isDirty && (
                        <span className="text-xs text-muted-foreground">You have unsaved changes</span>
                    )}
                    <Button type="submit" size="lg" rounded="xl" isLoading={isPending} disabled={!formState.isDirty}>
                        {isPending ? (
                            "Saving..."
                        ) : (
                            <>
                                <Save />
                                Save profile
                            </>
                        )}
                    </Button>
                </div>
            </form>
        </FormProvider>
    );
}

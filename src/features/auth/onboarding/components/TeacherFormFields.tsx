"use client";

import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useFormContext, useFormState } from "react-hook-form";
import { OnboardingFormValues } from "../schemas/onboardingSchema";
import { TeacherFormField } from "../types";

interface TeacherFormFieldsProps {
    fields: TeacherFormField[];
    className?: string;
}

/**
 * Draws a list of inputs from a data file. Used by the onboarding steps and by the teacher profile:
 * both forms have the same field names, so the same inputs work in both.
 *
 *   <TeacherFormFields fields={socialLinksFields} />
 */
export function TeacherFormFields({ fields, className }: TeacherFormFieldsProps) {
    const { register } = useFormContext<OnboardingFormValues>();
    // useFormState (not formState from the context): this component listens to the errors itself,
    // so it re-renders when they change (needed with the React Compiler, which memoizes components)
    const { errors } = useFormState<OnboardingFormValues>();

    return (
        <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", className)}>
            {fields.map((field) => {
                const Icon = field.icon;
                const sharedProps = {
                    id: field.id,
                    label: field.label,
                    placeholder: field.placeholder,
                    helperText: field.helperText,
                    errorText: errors[field.name]?.message,
                };

                return (
                    <div key={field.name} className={cn(field.isFullRow && "sm:col-span-2")}>
                        {field.isMultiline ? (
                            <Textarea {...sharedProps} {...register(field.name)} rows={4} />
                        ) : (
                            <Input
                                {...sharedProps}
                                {...register(field.name)}
                                type={field.type}
                                fullWidth
                                leftIcon={Icon && <Icon className="size-4 text-muted-foreground" />}
                            />
                        )}
                    </div>
                );
            })}
        </div>
    );
}

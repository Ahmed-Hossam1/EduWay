"use client";

import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { TeacherFormFields } from "../../components/TeacherFormFields";
import { stepOneFields } from "../data/stepOneInputs";

interface TeacherStepOneFormProps {
    className?: string;
}

// Step 1 · About you. Part of the ONE onboarding <form> (TeacherOnboardingContainer).
// First + last name come already filled (signup form or Google / GitHub).
export function TeacherStepOneForm({ className }: TeacherStepOneFormProps) {
    return (
        <div className={`flex flex-col gap-6 ${className || ""}`}>
            <TeacherFormFields fields={stepOneFields} />

            {/* ── Continue: submit → the container checks this step and moves to step 2 ── */}
            <div className="flex flex-col gap-3 pt-2">
                <Button
                    type="submit"
                    size="lg"
                    rounded="xl"
                    className="w-full text-base font-semibold transition-all duration-200 hover:shadow-lg hover:shadow-primary/20"
                >
                    <span>Continue to Teaching Information</span>
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </Button>

                <p className="text-center text-xs text-muted-foreground">
                    Step 1 of 3 — You will be able to edit your profile information at any time.
                </p>
            </div>
        </div>
    );
}

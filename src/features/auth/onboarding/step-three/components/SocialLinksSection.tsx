"use client";

import { TeacherFormFields } from "../../components/TeacherFormFields";
import { socialLinksFields } from "../data/socialLinksData";

interface SocialLinksSectionProps {
    className?: string;
}

export function SocialLinksSection({ className }: SocialLinksSectionProps) {
    return (
        <div className={`space-y-4 ${className || ""}`}>
            <div>
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground select-none">
                    Professional Links & Socials
                </label>
                <p className="text-xs text-muted-foreground mt-0.5">
                    Link your LinkedIn and personal website to verify your profile and showcase your credibility.
                </p>
            </div>

            <TeacherFormFields fields={socialLinksFields} className="sm:grid-cols-1" />
        </div>
    );
}

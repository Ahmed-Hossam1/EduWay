import { IconCard, IconInputConfig } from "@/types";

// One way to reach us: email, phone, address...
export type ContactInfoItem = IconCard & {
    id: string;
    value: string;
    href?: string;
};

export type ContactFormField = IconInputConfig<"fullName" | "email" | "subject">;

export interface ContactFaq {
    id: string;
    question: string;
    answer: string;
}

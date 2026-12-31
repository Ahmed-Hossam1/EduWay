import { LucideIcon } from "lucide-react";

// Small shapes used by many features. A shape that belongs to ONE feature stays in its own types/ folder.

// One link: navbar, footer, breadcrumb, sidebar, "not found" buttons...
export interface NavItem {
    label: string;
    href: string;
}

// A link with an icon (user menu, admin pages, teacher sidebar)
export interface IconNavItem extends NavItem {
    icon: LucideIcon;
}

// A list of icon links with an optional title
export interface NavGroup {
    label?: string;
    items: IconNavItem[];
}

export interface FooterColumn {
    title: string;
    links: NavItem[];
}

// T = the field names of the form, e.g. Input<keyof CourseDetailsValues>
// (PropertyKey = string | number | symbol, the same as "keyof any" without the any)
export interface Input<T extends PropertyKey> {
    id: string;
    name: T;
    type: string;
    label?: string;
    placeholder?: string;
}

// An app Input + an icon (login, signup, reset password, contact)
export type IconInputConfig<T extends PropertyKey> = Input<T> & {
    icon: LucideIcon;
    halfWidth?: boolean; // true → 2 inputs on the same row
};

// One choice of a sort select or a tab, e.g. LabeledOption<CourseSort>
export interface LabeledOption<T extends string = string> {
    value: T;
    label: string;
}

// An icon + a title + a text (auth hero, about page, contact page)
export interface IconCard {
    title: string;
    description: string;
    icon: LucideIcon;
}

// The API answers with only a message for the user
export interface MessageResponse {
    message: string;
}

// The API answers with a page of another site to open (Google / GitHub sign-in, Stripe payment)
export interface RedirectUrlResponse {
    url: string;
}

// What Next.js gives every error.tsx / global-error.tsx
export interface ErrorPageProps {
    error: Error & { digest?: string }; // digest = an id to find the error in the server logs
    reset: () => void; // tries to show the page again
}

import { NavItem } from "@/types";

// One numbered part of the terms / privacy page
export interface LegalSection {
    id: string; // the #anchor of the section
    title: string;
    paragraphs: string[];
    points?: string[]; // a bullet list under the paragraphs
    links?: NavItem[]; // pages of other companies
}

export interface LegalDocument {
    title: string;
    intro: string;
    updatedAt: string; // change it with every edit of the text
    sections: LegalSection[];
}

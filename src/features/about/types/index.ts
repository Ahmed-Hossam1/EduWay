import { IconCard, NavItem } from "@/types";

// "Our mission" / "Our vision", and the "What makes EduWay different" cards
export type AboutCard = IconCard & { id: string };

// One step of "How it works" (for students / for instructors): a card without the icon
export type AboutStep = Omit<AboutCard, "icon">;

// One column of "How it works": who it is for + its steps + where its button goes
export interface AboutPath {
    id: "students" | "instructors";
    title: string;
    steps: AboutStep[];
    cta: NavItem;
}

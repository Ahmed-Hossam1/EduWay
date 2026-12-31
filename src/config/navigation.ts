import { Plug, UserCheck } from "lucide-react";
import { FooterColumn, IconNavItem, NavItem } from "@/types";

export const navItems: NavItem[] = [
    { label: "Home", href: "/" },
    { label: "Courses", href: "/courses" },
    { label: "Instructors", href: "/instructors" },
    { label: "About", href: "/about" },
    { label: "contact", href: "/contact" },
];

// The admin pages: the links under the Navbar + the admin's user menu
export const adminNavItems: IconNavItem[] = [
    { label: "Teacher applications", href: "/admin/applications", icon: UserCheck },
    { label: "Integrations", href: "/admin/settings/integrations", icon: Plug },
];

// Navbar search → "Trending" list (the most popular course names)
// Static for now (UI only). Later: load the top courses from the database.
export const trendingSearches: string[] = [
    "HTML & CSS Crash Course",
    "JavaScript Fundamentals",
    "SQL for Data Analysis",
    "Complete Web Development Bootcamp",
    "Data Science with Python: Zero to Hero",
    "UX Research Basics",
];

export const footerColumns: FooterColumn[] = [
    {
        title: "Explore",
        links: [
            { label: "Courses", href: "/courses" },
            { label: "Categories", href: "/categories" },
            { label: "Instructors", href: "/instructors" },
        ],
    },
    {
        title: "Company",
        links: [
            { label: "About Us", href: "/about" },
            { label: "Contact", href: "/contact" },
        ],
    },
    {
        title: "Support",
        links: [
            { label: "FAQs", href: "/faqs" },
            { label: "Terms of Service", href: "/terms" },
            { label: "Privacy Policy", href: "/privacy" },
        ],
    },
];

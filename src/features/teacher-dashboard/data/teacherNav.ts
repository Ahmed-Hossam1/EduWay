import { BookCopy, ExternalLink, IdCard, LayoutDashboard, SquarePlus, Star, Users, Wallet } from "lucide-react";
import { NavGroup } from "@/types";

// The links of the teacher sidebar (remove "soon" when the page is built)
export const teacherNav: NavGroup[] = [
    {
        label: "Teaching",
        items: [
            { label: "Overview", href: "/teacher/dashboard", icon: LayoutDashboard },
            { label: "My courses", href: "/teacher/courses", icon: BookCopy, },
            { label: "Create course", href: "/teacher/courses/new", icon: SquarePlus, },
            { label: "Students", href: "/teacher/students", icon: Users, },
            { label: "Earnings", href: "/teacher/earnings", icon: Wallet, },
            { label: "Reviews", href: "/teacher/reviews", icon: Star, },
        ],
    },
    {
        label: "Account",
        items: [
            { label: "Instructor profile", href: "/teacher/profile", icon: IdCard, },
            { label: "View site", href: "/", icon: ExternalLink },
        ],
    },
];

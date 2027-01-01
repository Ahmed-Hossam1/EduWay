import {
    BookCopy,
    BookOpen,
    ClipboardList,
    ExternalLink,
    GraduationCap,
    Heart,
    IdCard,
    LayoutDashboard,
    Receipt,
    ShoppingCart,
    SquarePlus,
    UserCog,
} from "lucide-react";
import { getAuthRedirectRoute } from "@/features/auth/shared/utils/getAuthRedirectRoute";
import { NavGroup } from "@/types";
import { ProfileSummary } from "../types";

// Everyone who can buy a course (students + teachers)
const learningGroup: NavGroup = {
    label: "Learning",
    items: [
        { label: "My learning", href: "/my-learning", icon: BookOpen },
        { label: "Wishlist", href: "/wishlist", icon: Heart },
        { label: "Cart", href: "/cart", icon: ShoppingCart },
    ],
};

const teachingGroup: NavGroup = {
    label: "Teaching",
    items: [
        { label: "Dashboard", href: "/teacher/dashboard", icon: LayoutDashboard },
        { label: "My courses", href: "/teacher/courses", icon: BookCopy },
        { label: "Create course", href: "/teacher/courses/new", icon: SquarePlus },
    ],
};

/**
 * The links of the user menu, for every role. A new page = one more line here.
 *
 *   admin                  → Dashboard only (the admin pages are inside it)
 *   teacher + approved     → Teaching + Learning + Profile
 *   teacher, not approved  → his application (onboarding / waiting / rejected) + Learning
 *   student                → Learning + purchases + settings + become a teacher
 */
export function getUserMenuGroups({ id, role, status }: Pick<ProfileSummary, "id" | "role" | "status">): NavGroup[] {
    if (role === "admin") return [{ items: [{ label: "Dashboard", href: "/admin", icon: LayoutDashboard }] }];

    if (role === "teacher" && status === "approved") {
        return [
            teachingGroup,
            learningGroup,
            {
                label: "Profile",
                items: [
                    { label: "Edit profile", href: "/teacher/profile", icon: IdCard },
                    { label: "My public page", href: `/instructors/${id}`, icon: ExternalLink },
                ],
            },
        ];
    }

    if (role === "teacher") {
        return [
            {
                label: "Teaching",
                items: [
                    {
                        label: status === "onboarding" ? "Complete your profile" : "Application status",
                        href: getAuthRedirectRoute(role, status),
                        icon: ClipboardList,
                    },
                ],
            },
            learningGroup,
        ];
    }

    // not all the above the default menu for student 
    return [
        {
            items: [
                ...learningGroup.items,
                { label: "Purchase history", href: "/student/purchases", icon: Receipt },
            ],
        },
        {
            items: [
                { label: "Profile settings", href: "/account/settings", icon: UserCog },
                // no role yet (before choose-role) → he can't become a teacher from here
               ...(role === "student"
                    ? [{ label: "Become a teacher", href: "/account/become-teacher", icon: GraduationCap }]
                    : []),
            ],
        },
    ];
}

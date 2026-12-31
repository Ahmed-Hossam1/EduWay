import {
    BookCopy,
    BookOpen,
    ClipboardList,
    ExternalLink,
    Heart,
    IdCard,
    LayoutDashboard,
    ShoppingCart,
    SquarePlus,
} from "lucide-react";
import { adminNavItems } from "@/config/navigation";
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
 * The links of the user menu, for every role. Only pages that exist:
 * a new page (earnings, purchases, settings...) = one more line here.
 *
 *   admin                  → Manage (the admin pages). He doesn't buy → no learning links
 *   teacher + approved     → Teaching + Learning + Profile
 *   teacher, not approved  → his application (onboarding / waiting / rejected) + Learning
 *   student                → Learning
 */
export function getUserMenuGroups({ id, role, status }: Pick<ProfileSummary, "id" | "role" | "status">): NavGroup[] {
    if (role === "admin") return [{ label: "Manage", items: adminNavItems }];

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

    return [learningGroup];
}

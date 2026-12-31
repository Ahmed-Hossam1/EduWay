"use client";

import { Fragment } from "react";
import { LogOut } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuLinkItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLogout } from "../hooks/useLogout";
import { ProfileSummary } from "../types";
import { getUserMenuGroups } from "../utils/getUserMenuGroups";
import { UserAvatar } from "./UserAvatar";
import { UserMenuHeader } from "./UserMenuHeader";

type UserMenuProps = {
    profile: ProfileSummary;
};

// The avatar menu, one for every role. The links of each role → getUserMenuGroups
export function UserMenu({ profile }: UserMenuProps) {
    const { mutate: logout } = useLogout();
    const person = { firstName: profile.first_name, lastName: profile.last_name, avatarUrl: profile.avatar_url };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                aria-label="Open user menu"
                className="cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
                <UserAvatar {...person} />
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-60">
                <UserMenuHeader {...person} role={profile.role} status={profile.status} />

                {getUserMenuGroups(profile).map((group) => (
                    <Fragment key={group.items[0].href}>
                        <DropdownMenuSeparator />
                        <DropdownMenuGroup>
                            {group.label && <DropdownMenuLabel>{group.label}</DropdownMenuLabel>}
                            {group.items.map((item) => (
                                <DropdownMenuLinkItem key={item.href} href={item.href}>
                                    <item.icon />
                                    {item.label}
                                </DropdownMenuLinkItem>
                            ))}
                        </DropdownMenuGroup>
                    </Fragment>
                ))}
                <DropdownMenuSeparator />

                {/* Log out is an action, not a page → a normal item */}
                <DropdownMenuItem variant="destructive" onClick={() => logout()}>
                    <LogOut />
                    Log out
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

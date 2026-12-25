export type UserRole = "student" | "teacher" | "admin";

export type ProfileStatus = "approved" | "onboarding" | "waiting" | "rejected";

export interface Profile {
    id: string;
    first_name: string | null;
    last_name: string | null;
    avatar_url: string | null;
    role: UserRole;
    status: ProfileStatus;
    created_at: string;
    updated_at: string;
}

// Who a person is: the only part of a profile other people see (course teacher, comment author...)
export type ProfileIdentity = Pick<Profile, "id" | "first_name" | "last_name" | "avatar_url">;

// The name + photo as component props (UserAvatar, the menus, the teacher sidebar)
export type UserAvatarInfo = {
    firstName: string | null;
    lastName: string | null;
    avatarUrl: string | null;
};

// What the user menus show: the person + his role badge
export type UserMenuInfo = UserAvatarInfo & {
    role: UserRole;
    status: ProfileStatus | null;
};

// The small part of the profile that /api/auth/me returns (navbar, avatar, ...)
export type ProfileSummary = ProfileIdentity &
    Pick<Profile, "role" | "status"> & {
        headline: string | null; // the teacher headline (null for a student, or a teacher who didn't fill it)
    };

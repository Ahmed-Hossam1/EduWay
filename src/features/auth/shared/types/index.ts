import { UserRole } from "@/features/profile/types";

// Roles a user can pick by himself during signup (admin is assigned manually)
export type AuthRole = Exclude<UserRole, "admin">;

// What login / choose-role / reset password / onboarding answer: where to go next
export interface AuthResponse {
    nextRoute: string;
}

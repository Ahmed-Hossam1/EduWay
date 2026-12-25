import { apiClient } from "@/lib/axios/apiClient";
import { AuthResponse } from "../../shared/types";

// POST /api/onboarding/reapply → a rejected teacher goes back to the onboarding
export const reapplyService = async () => {
    return await apiClient.post<AuthResponse>("/onboarding/reapply");
};

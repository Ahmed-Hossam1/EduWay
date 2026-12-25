import { apiClient } from "@/lib/axios/apiClient";
import { MessageResponse } from "@/types";
import { AuthResponse } from "../../shared/types";
import { OnboardingFormValues } from "../schemas/onboardingSchema";

// POST /api/onboarding => saves the teacher profile and sends it for review
export const submitOnboardingService = async (values: OnboardingFormValues) => {
    return await apiClient.post<AuthResponse & MessageResponse>("/onboarding", values);
};

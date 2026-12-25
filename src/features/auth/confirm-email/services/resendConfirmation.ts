import { apiClient } from "@/lib/axios/apiClient";
import { MessageResponse } from "@/types";
import { ResendConfirmationSchemaType } from "../schemas/resendConfirmationSchema";

// POST /api/auth/resend-confirmation → Supabase sends the "Confirm signup" email again
export const resendConfirmationService = async (data: ResendConfirmationSchemaType) => {
    return await apiClient.post<MessageResponse>("/auth/resend-confirmation", data);
};

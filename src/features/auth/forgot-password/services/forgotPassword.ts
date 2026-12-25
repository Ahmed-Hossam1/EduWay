import { apiClient } from "@/lib/axios/apiClient";
import { MessageResponse } from "@/types";
import { ForgotPasswordSchemaType } from "../schemas/forgotPasswordSchema";

// POST /api/auth/forgot-password → Supabase sends the reset email
export const forgotPasswordService = async (data: ForgotPasswordSchemaType) => {
    return await apiClient.post<MessageResponse>("/auth/forgot-password", data);
};

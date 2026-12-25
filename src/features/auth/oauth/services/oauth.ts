import { apiClient } from "@/lib/axios/apiClient";
import { RedirectUrlResponse } from "@/types";
import { OAuthProvider } from "../types";

// POST /api/auth/oauth → the url of the Google / GitHub sign-in page
export const startOAuthService = async (provider: OAuthProvider): Promise<string> => {
    const response = await apiClient.post<RedirectUrlResponse>("/auth/oauth", { provider });
    return response.url;
};

import { apiClient } from "@/lib/axios/apiClient";
import { RedirectUrlResponse } from "@/types";

// POST /api/checkout → the server buys the whole cart and returns the Stripe url
export const startCheckoutService = async (): Promise<string> => {
    const response = await apiClient.post<RedirectUrlResponse>("/checkout");
    return response.url;
};

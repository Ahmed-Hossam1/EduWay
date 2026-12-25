import { apiClient } from "@/lib/axios/apiClient";
import { CourseIdsResponse } from "@/features/courses/types";

// The browser talks to /api/wishlist (the routes check the user and call Supabase)

export const getWishlistIdsService = async (): Promise<string[]> => {
    const response = await apiClient.get<CourseIdsResponse>("/wishlist");
    return response.courseIds;
};

export const addToWishlistService = async (courseId: string) => {
    return await apiClient.post("/wishlist", { courseId });
};

export const removeFromWishlistService = async (courseId: string) => {
    return await apiClient.delete(`/wishlist/${courseId}`);
};

export const removeAllFromWishlistService = async () => {
    return await apiClient.delete(`/wishlist`);
};

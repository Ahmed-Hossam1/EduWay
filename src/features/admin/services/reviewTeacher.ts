import { apiClient } from "@/lib/axios/apiClient";
import { MessageResponse } from "@/types";
import { ReviewValues } from "../schemas/teacherApplicationsSchemas";

// PATCH /api/admin/applications/:teacherId/review → approve, or reject with a reason
export const reviewTeacherService = async (teacherId: string, values: ReviewValues) => {
    return await apiClient.patch<MessageResponse>(`/admin/applications/${teacherId}/review`, values);
};

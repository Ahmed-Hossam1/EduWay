import { apiClient } from "@/lib/axios/apiClient";
import { MessageResponse } from "@/types";
import { ReviewValues } from "../schemas/teacherApplicationsSchemas";

// PATCH /api/admin/teachers/:teacherId/review → approve, or reject with a reason
export const reviewTeacherService = async (teacherId: string, values: ReviewValues) => {
    return await apiClient.patch<MessageResponse>(`/admin/teachers/${teacherId}/review`, values);
};

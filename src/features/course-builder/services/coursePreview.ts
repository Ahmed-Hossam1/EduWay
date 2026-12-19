import { apiClient } from "@/lib/axios/apiClient";
import { VideoStatus } from "@/features/courses/types";

// ---------- the course preview video (YouTube) ----------

// POST /api/courses/:courseId/preview-video/upload-session → { uploadUrl } (where the browser sends the pieces)
export const createPreviewUploadSessionService = async ({ courseId, file }: { courseId: string; file: File }) => {
    return await apiClient.post<{ uploadUrl: string }>(`/courses/${courseId}/preview-video/upload-session`, {
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
    });
};

// PUT /api/courses/:courseId/preview-video  { videoId } → the server checks it on YouTube + saves it
export const saveCoursePreviewService = async ({ courseId, videoId }: { courseId: string; videoId: string }) => {
    return await apiClient.put<{ message: string; status: VideoStatus }>(`/courses/${courseId}/preview-video`, {
        videoId,
    });
};

// GET /api/courses/:courseId/preview-video/status → did YouTube finish preparing it? (asked every few seconds)
export const getCoursePreviewStatusService = async (courseId: string) => {
    return await apiClient.get<{ status: VideoStatus }>(`/courses/${courseId}/preview-video/status`);
};

// DELETE /api/courses/:courseId/preview-video
export const removeCoursePreviewService = async (courseId: string) => {
    return await apiClient.delete<{ message: string }>(`/courses/${courseId}/preview-video`);
};

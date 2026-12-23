import { apiClient } from "@/lib/axios/apiClient";
import { LessonValues } from "../schemas/curriculumSchemas";
import { VideoStatus } from "@/features/courses/types";
import { CurriculumLesson, CurriculumSection } from "../types";

// The browser talks to /api/courses/:courseId/sections, /api/sections/..., /api/lessons/...

// ---------- sections ----------

// POST /api/courses/:courseId/sections → the new section
export const addSectionService = async ({ courseId, title }: { courseId: string; title: string }) => {
    return await apiClient.post<CurriculumSection>(`/courses/${courseId}/sections`, { title });
};

// PATCH /api/sections/:sectionId
export const renameSectionService = async ({ sectionId, title }: { sectionId: string; title: string }) => {
    return await apiClient.patch<{ message: string }>(`/sections/${sectionId}`, { title });
};

// DELETE /api/sections/:sectionId
export const deleteSectionService = async (sectionId: string) => {
    return await apiClient.delete<{ message: string }>(`/sections/${sectionId}`);
};

// PATCH /api/courses/:courseId/sections → the section ids in the new order
export const reorderSectionsService = async ({ courseId, ids }: { courseId: string; ids: string[] }) => {
    return await apiClient.patch<{ message: string }>(`/courses/${courseId}/sections`, { ids });
};

// ---------- lessons ----------

// POST /api/sections/:sectionId/lessons → the new lesson
export const addLessonService = async ({ sectionId, title }: { sectionId: string; title: string }) => {
    return await apiClient.post<CurriculumLesson>(`/sections/${sectionId}/lessons`, { title });
};

// PATCH /api/lessons/:lessonId
export const updateLessonService = async ({ lessonId, values }: { lessonId: string; values: LessonValues }) => {
    return await apiClient.patch<{ message: string }>(`/lessons/${lessonId}`, values);
};

// DELETE /api/lessons/:lessonId
export const deleteLessonService = async (lessonId: string) => {
    return await apiClient.delete<{ message: string }>(`/lessons/${lessonId}`);
};

// PATCH /api/sections/:sectionId/lessons → the lesson ids of the section in the new order
export const reorderLessonsService = async ({ sectionId, ids }: { sectionId: string; ids: string[] }) => {
    return await apiClient.patch<{ message: string }>(`/sections/${sectionId}/lessons`, { ids });
};

// ---------- lesson videos ----------

// POST /api/lessons/:lessonId/video/upload-session → { uploadUrl } (where the browser sends the video pieces)
export const createUploadSessionService = async ({ lessonId, file }: { lessonId: string; file: File }) => {
    return await apiClient.post<{ uploadUrl: string }>(`/lessons/${lessonId}/video/upload-session`, {
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
    });
};

// PUT /api/lessons/:lessonId/video  { videoId } → the video is on YouTube: the server checks it + saves it
export const saveLessonVideoService = async ({ lessonId, videoId }: { lessonId: string; videoId: string }) => {
    return await apiClient.put<{ message: string; status: VideoStatus }>(`/lessons/${lessonId}/video`, { videoId });
};

// GET /api/lessons/:lessonId/video/status → did YouTube finish preparing it? (asked every few seconds)
export const getLessonVideoStatusService = async (lessonId: string) => {
    return await apiClient.get<{ status: VideoStatus }>(`/lessons/${lessonId}/video/status`);
};

// DELETE /api/lessons/:lessonId/video
export const removeLessonVideoService = async (lessonId: string) => {
    return await apiClient.delete<{ message: string }>(`/lessons/${lessonId}/video`);
};

// ---------- lesson posters ----------

// PUT /api/lessons/:lessonId/poster  (form data: file) → uploads the picture + saves it as the poster
export const saveLessonPosterService = async ({ lessonId, file }: { lessonId: string; file: File }) => {
    const formData = new FormData();
    formData.append("file", file);

    // our axios sends JSON by default → a file needs form data
    return await apiClient.put<{ message: string; posterUrl: string }>(`/lessons/${lessonId}/poster`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });
};

// DELETE /api/lessons/:lessonId/poster
export const removeLessonPosterService = async (lessonId: string) => {
    return await apiClient.delete<{ message: string }>(`/lessons/${lessonId}/poster`);
};

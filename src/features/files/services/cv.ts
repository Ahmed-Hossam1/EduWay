import { apiClient } from "@/lib/axios/apiClient";

// POST /api/cv  (form data) → { name, size }
// onProgress: called many times while the file is being sent, with the percent (0 → 100)
export const sendCV = async (file: File, onProgress: (percent: number) => void) => {
    const formData = new FormData();
    formData.append("file", file);

    // our axios sends JSON by default → a file needs form data
    return await apiClient.post<{ name: string; size: number }>("/cv", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (event) => {
            // the browser doesn't always know the full size → no percent
            if (!event.total) return;

            const percent = Math.round((event.loaded * 100) / event.total);
            onProgress(percent);
        },
    });
};

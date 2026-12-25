import { FormImageFolder } from "@/constants/images";
import { apiClient } from "@/lib/axios/apiClient";

// POST /api/images  (form data) → { url } the public link of the uploaded image
export const uploadImageService = async ({ folder, file }: { folder: FormImageFolder; file: File }) => {
    const formData = new FormData();
    formData.append("folder", folder);
    formData.append("file", file);

    // our axios sends JSON by default → a file needs form data
    return await apiClient.post<{ url: string }>("/images", formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });
};

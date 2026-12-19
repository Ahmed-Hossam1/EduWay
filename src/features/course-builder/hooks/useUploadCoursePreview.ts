import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/axios/getErrorMessage";
import { createPreviewUploadSessionService, saveCoursePreviewService } from "../services/coursePreview";
import { useYouTubeVideoUpload } from "./useYouTubeVideoUpload";

/**
 * Upload the course preview video to YouTube (resumable, real progress), then save it for the course.
 * The upload itself is useYouTubeVideoUpload; this hook gives it the course's API calls.
 * The edit page comes from the server (not React Query) → router.refresh() shows "Preparing...".
 *
 *   const { upload, cancel, progress, isUploading, isSaving } = useUploadCoursePreview(course.id);
 *   upload(file);
 */
export const useUploadCoursePreview = (courseId: string) => {
    const router = useRouter();

    const { mutate: saveCoursePreview, isPending: isSaving } = useMutation({
        mutationFn: saveCoursePreviewService,

        onSuccess: () => {
            toast.success("Preview uploaded. YouTube is preparing it...");
            router.refresh();
        },

        onError: (error) => {
            console.error(error);
            toast.error(getErrorMessage(error, "Couldn't save the preview video"));
        },
    });

    const videoUpload = useYouTubeVideoUpload({
        target: `course-preview:${courseId}`,
        createSession: (file) => createPreviewUploadSessionService({ courseId, file }),
        onUploaded: (videoId) => saveCoursePreview({ courseId, videoId }),
    });

    return { ...videoUpload, isSaving };
};

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/axios/getErrorMessage";
import { removeCoursePreviewService } from "../services/coursePreview";

/**
 * Remove the course preview video (the database + the video on YouTube).
 * The edit page comes from the server (not React Query) → router.refresh() asks for it again.
 *
 *   removeCoursePreview(courseId, { onSuccess: closeDialog });
 */
export const useRemoveCoursePreview = () => {
    const router = useRouter();

    return useMutation({
        mutationFn: removeCoursePreviewService,

        onSuccess: () => {
            toast.success("Preview video removed");
            router.refresh();
        },

        onError: (error) => {
            console.error(error);
            toast.error(getErrorMessage(error, "Couldn't remove the preview video"));
        },
    });
};

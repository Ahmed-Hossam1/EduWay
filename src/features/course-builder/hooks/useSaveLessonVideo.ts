import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/axios/getErrorMessage";
import { saveLessonVideoService } from "../services/curriculum";

/**
 * The last step of the upload (useUploadLessonVideo calls it): send the YouTube video id to our API.
 * The server checks the video on YouTube and saves it → "Preparing the stream..." in the Curriculum.
 * The curriculum comes from the server (not React Query) → router.refresh() asks for it again.
 *
 *   await saveLessonVideo({ lessonId, videoId }); // videoId = what YouTube answered after the last piece
 */
export const useSaveLessonVideo = () => {
    const router = useRouter();

    return useMutation({
        mutationFn: saveLessonVideoService,

        onSuccess: () => {
            toast.success("Video uploaded. YouTube is preparing it...");
            router.refresh();
        },

        onError: (error) => {
            console.error(error);
            toast.error(getErrorMessage(error, "Couldn't save the video"));
        },
    });
};

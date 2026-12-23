import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { COURSE_IMAGE_MAX_WIDTH } from "@/constants/images";
import { getErrorMessage } from "@/lib/axios/getErrorMessage";
import { compressImage } from "@/lib/utils";
import { saveLessonPosterService } from "../services/curriculum";

/**
 * Compress the picked picture in the browser, then upload it + save it as the lesson poster (one step).
 * The curriculum comes from the server (not React Query) → router.refresh() asks for it again.
 *
 *   saveLessonPoster({ lessonId, file });
 */
export const useSaveLessonPoster = () => {
    const router = useRouter();

    return useMutation({
        mutationFn: async ({ lessonId, file }: { lessonId: string; file: File }) => {
            const compressed = await compressImage(file, COURSE_IMAGE_MAX_WIDTH);
            return await saveLessonPosterService({ lessonId, file: compressed });
        },

        onSuccess: () => {
            toast.success("Poster saved");
            router.refresh();
        },

        onError: (error) => {
            console.error(error);
            toast.error(getErrorMessage(error, "Couldn't save the poster"));
        },
    });
};

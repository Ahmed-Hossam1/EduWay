import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { COURSE_IMAGE_MAX_WIDTH } from "@/constants/images";
import { releasePickedImage, uploadPickedImage } from "@/features/images/utils/uploadPickedImage";
import { getErrorMessage } from "@/lib/axios/getErrorMessage";
import { CourseDetailsValues } from "../schemas/courseDetailsSchema";
import { updateCourseDetailsService } from "../services/courseBuilder";

/**
 * "Save" on the Details tab: upload the picked course image (if there is one), then save.
 * → the saved values (thumbnailUrl = the real link), so the form can start again from them.
 * The edit page comes from the server (not React Query) → router.refresh() asks for it again,
 * so the header title and the publish checklist update.
 *
 *   const { mutate: saveDetails, isPending } = useUpdateCourseDetails();
 *   saveDetails({ courseId, values }, { onSuccess: (savedValues) => reset(savedValues) });
 */
export const useUpdateCourseDetails = () => {
    const router = useRouter();

    return useMutation({
        mutationFn: async ({ courseId, values }: { courseId: string; values: CourseDetailsValues }) => {
            const thumbnailUrl = await uploadPickedImage(values.thumbnailUrl, {
                folder: "courses",
                maxWidth: COURSE_IMAGE_MAX_WIDTH,
            });
            const savedValues = { ...values, thumbnailUrl };
            await updateCourseDetailsService({ courseId, values: savedValues });
            return savedValues;
        },

        onSuccess: (_savedValues, { values }) => {
            releasePickedImage(values.thumbnailUrl);
            toast.success("Details saved");
            router.refresh();
        },

        onError: (error) => {
            console.error(error);
            toast.error(getErrorMessage(error, "Couldn't save the details"));
        },
    });
};

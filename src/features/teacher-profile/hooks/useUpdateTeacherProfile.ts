import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AVATAR_MAX_WIDTH } from "@/constants/images";
import { releasePickedImage, uploadPickedImage } from "@/features/images/utils/uploadPickedImage";
import { getErrorMessage } from "@/lib/axios/getErrorMessage";
import { TeacherProfileValues } from "../schemas/teacherProfileSchema";
import { updateTeacherProfileService } from "../services/teacherProfile";

/**
 * "Save profile" mutation: upload the picked photo (if there is one), then save.
 * → the saved values (avatarUrl = the real link), so the form can start again from them.
 * On success: shows a toast and refreshes the server page (re-fetches the profile).
 *
 *   const { mutate: saveProfile, isPending } = useUpdateTeacherProfile();
 *   saveProfile(values, { onSuccess: (savedValues) => form.reset(savedValues) });
 */
export const useUpdateTeacherProfile = () => {
    const router = useRouter();

    return useMutation({
        mutationFn: async (values: TeacherProfileValues) => {
            const avatarUrl = await uploadPickedImage(values.avatarUrl, {
                folder: "avatars",
                maxWidth: AVATAR_MAX_WIDTH,
            });
            const savedValues = { ...values, avatarUrl };
            await updateTeacherProfileService(savedValues);
            return savedValues;
        },

        onSuccess: (_savedValues, values) => {
            releasePickedImage(values.avatarUrl);
            toast.success("Profile saved");
            router.refresh();
        },

        onError: (error) => {
            console.error(error);
            toast.error(getErrorMessage(error, "Couldn't save the profile"));
        },
    });
};

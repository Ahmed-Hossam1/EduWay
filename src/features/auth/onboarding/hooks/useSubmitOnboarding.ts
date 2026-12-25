import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AVATAR_MAX_WIDTH } from "@/constants/images";
import { releasePickedImage, uploadPickedImage } from "@/features/images/utils/uploadPickedImage";
import { getErrorMessage } from "@/lib/axios/getErrorMessage";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { OnboardingFormValues } from "../schemas/onboardingSchema";
import { profileQueryKey } from "@/features/profile/hooks/useProfile";
import { submitOnboardingService } from "../services/submitOnboarding";

/**
 * "Finish" button of the onboarding: upload the picked photo (if there is one) -> save -> go to /account/waiting.
 */
export const useSubmitOnboarding = () => {
    const router = useRouter();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (values: OnboardingFormValues) => {
            const avatarUrl = await uploadPickedImage(values.avatarUrl, {
                folder: "avatars",
                maxWidth: AVATAR_MAX_WIDTH,
            });
            return await submitOnboardingService({ ...values, avatarUrl });
        },
        onSuccess(response, values) {
            releasePickedImage(values.avatarUrl);
            // the name / photo may have changed => the Navbar loads the profile again
            queryClient.invalidateQueries({ queryKey: profileQueryKey });
            toast.success("Your profile was submitted for review");
            router.push(response.nextRoute);
        },
        onError(err) {
            console.error(err);
            toast.error(getErrorMessage(err, "Failed to submit your profile"));
        },
    });
};

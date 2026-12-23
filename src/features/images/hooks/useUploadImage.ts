import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/axios/getErrorMessage";
import { compressImage } from "@/lib/utils";
import { uploadImageService } from "../services/images";

type UploadImageOptions = {
    folder: "avatars" | "courses";
    maxWidth: number; // AVATAR_MAX_WIDTH / COURSE_IMAGE_MAX_WIDTH
    onUploaded: (url: string) => void; // put the link in the form
};

/**
 * Compress an image in the browser, then upload it → its link goes to the form (saved with the form).
 * isPending covers both steps (compress + upload).
 *
 *   const { mutate: uploadImage, isPending } = useUploadImage({
 *       folder: "avatars",
 *       maxWidth: AVATAR_MAX_WIDTH,
 *       onUploaded: (url) => field.onChange(url),
 *   });
 *   uploadImage(file);
 */
export const useUploadImage = ({ folder, maxWidth, onUploaded }: UploadImageOptions) => {
    return useMutation({
        mutationFn: async (file: File) => {
            const compressed = await compressImage(file, maxWidth);
            return await uploadImageService({ folder, file: compressed });
        },

        onSuccess: ({ url }) => onUploaded(url),

        onError: (error) => {
            console.error(error);
            toast.error(getErrorMessage(error, "Couldn't upload the image"));
        },
    });
};

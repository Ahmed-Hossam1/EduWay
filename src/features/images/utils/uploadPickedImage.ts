import { FormImageFolder } from "@/constants/images";
import { compressImage } from "@/lib/utils";
import { uploadImageService } from "../services/images";
import { isPickedImage } from "./isPickedImage";

type UploadPickedImageOptions = {
    folder: FormImageFolder;
    maxWidth: number; // AVATAR_MAX_WIDTH / COURSE_IMAGE_MAX_WIDTH
};

// temporary link → its real link. The upload worked but the save failed → "Save" again doesn't upload it twice
const uploadedImages = new Map<string, string>();

/**
 * The image step of a form's save: uploads the image ONLY if the user picked a new one.
 *   a picked image ("blob:...") → compress → upload → the real link
 *   anything else (not changed, or "" = no image) → the same value, no request
 *
 * Call it inside the mutationFn of the form, BEFORE saving → isPending covers the upload + the save.
 *
 * @example
 * const avatarUrl = await uploadPickedImage(values.avatarUrl, { folder: "avatars", maxWidth: AVATAR_MAX_WIDTH });
 * return await updateTeacherProfileService({ ...values, avatarUrl });
 */
export async function uploadPickedImage(url: string, { folder, maxWidth }: UploadPickedImageOptions) {
    if (!isPickedImage(url)) return url;

    const alreadyUploaded = uploadedImages.get(url);
    if (alreadyUploaded) return alreadyUploaded;

    // the temporary link → the picked file again (read from the browser memory, not from the internet)
    const blob = await (await fetch(url)).blob();
    const file = new File([blob], "image", { type: blob.type });

    const compressed = await compressImage(file, maxWidth);
    const { url: realUrl } = await uploadImageService({ folder, file: compressed });

    uploadedImages.set(url, realUrl);
    return realUrl;
}

/**
 * The picked image is not needed anymore (another one was picked, removed, or saved) → free its memory.
 * A normal link is ignored.
 */
export function releasePickedImage(url: string) {
    if (!isPickedImage(url)) return;
    URL.revokeObjectURL(url);
    uploadedImages.delete(url);
}

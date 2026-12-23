import "server-only";
import { SupabaseClient } from "@supabase/supabase-js";
import { IMAGE_MIME_TYPES, MAX_IMAGE_SIZE } from "@/constants/images";

const IMAGES_BUCKET = "images";

// every public link of the bucket starts with this
const PUBLIC_URL_START = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${IMAGES_BUCKET}/`;

// the 3 folders inside the folder of every user: "<user id>/avatars/...", "<user id>/courses/..."
export type ImageFolder = "avatars" | "courses" | "posters";

/**
 * Checks the image of an upload request (never trust the browser: it may skip compressImage).
 *
 * @returns the problem to show the user, or null when the file is fine
 *
 * @example
 * const file = formData.get("file");
 * getImageFileError(file) // "The image is too large (max 4 MB)" | null
 */
export function getImageFileError(file: File): string | null {
    if (!IMAGE_MIME_TYPES.includes(file.type)) return "Please choose a JPG, PNG or WebP image";
    if (file.size === 0) return "This image is empty";
    if (file.size > MAX_IMAGE_SIZE) return `The image is too large (max ${MAX_IMAGE_SIZE / 1024 / 1024} MB)`;
    return null;
}

/**
 * Uploads an image to the user's own folder. Every upload gets a NEW random name
 * → a new link → the browser never shows the old picture after a change.
 *
 * @param supabase the client from requireUser() (it has the user's session → RLS checks the folder)
 * @returns path = the place in the bucket (needed to delete it), url = the link to show it
 *
 * @example
 * const { path, url } = await uploadImage(supabase, user.id, "avatars", file);
 * // path: "51ab.../avatars/9f2c....webp"
 * // url:  "https://xyz.supabase.co/storage/v1/object/public/images/51ab.../avatars/9f2c....webp"
 */
export async function uploadImage(supabase: SupabaseClient, userId: string, folder: ImageFolder, file: File) {
    const extension = file.type.replace("image/", ""); // "image/webp" → "webp"
    const path = `${userId}/${folder}/${crypto.randomUUID()}.${extension}`;

    const { error } = await supabase.storage.from(IMAGES_BUCKET).upload(path, file, {
        contentType: file.type,
        cacheControl: "31536000", // one year: this file never changes (a new image = a new name)
    });
    if (error) throw error;

    return { path, url: PUBLIC_URL_START + path };
}

/**
 * The path of one of OUR images from its link, or null when the image is not in our bucket.
 *
 * @example
 * getImagePath("https://xyz.supabase.co/storage/v1/object/public/images/51ab/avatars/1.webp") // "51ab/avatars/1.webp"
 * getImagePath("https://lh3.googleusercontent.com/...") // null (the Google photo: nothing to delete)
 * getImagePath("/images/course-web-dev.jpg")            // null (a picture of the site itself)
 */
export function getImagePath(url: string | null | undefined): string | null {
    return url?.startsWith(PUBLIC_URL_START) ? url.slice(PUBLIC_URL_START.length) : null;
}

/**
 * Deletes images that are not used anymore. null = nothing there → skipped.
 * A failed delete is only logged: the database change is already done, a leftover file must not break the request.
 *
 * @example
 * await deleteImages(supabase, [getImagePath(oldAvatarUrl)]);
 */
export async function deleteImages(supabase: SupabaseClient, paths: (string | null)[]) {
    const realPaths = paths.filter((path) => path !== null);
    if (realPaths.length === 0) return;

    const { error } = await supabase.storage.from(IMAGES_BUCKET).remove(realPaths);
    if (error) console.error("Couldn't delete images from the storage:", error.message);
}

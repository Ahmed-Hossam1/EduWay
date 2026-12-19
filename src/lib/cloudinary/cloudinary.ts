import "server-only";
import { v2 as cloudinary } from "cloudinary";

/* Cloudinary on the SERVER (the secret never reaches the browser — "server-only" breaks the build if it does)

 Used for the IMAGES only (the videos are on YouTube): course images, lesson posters, avatars
 - sign an upload (only our server can allow an upload to our account)
 - read an uploaded image (its real link)
 - delete an image that is not used anymore
*/

cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_SECRET_KEY,
    secure: true,
});

export { cloudinary };

// Delete some images (a lesson poster, an old course image). A failed delete is only logged:
// the database change is already done, a leftover file must not break the request.
export async function deleteCloudinaryImages(publicIds: string[]) {
    for (const publicId of publicIds) {
        try {
            await cloudinary.uploader.destroy(publicId, { resource_type: "image", invalidate: true });
        } catch (error) {
            console.error(`Couldn't delete the image ${publicId} from Cloudinary:`, error);
        }
    }
}

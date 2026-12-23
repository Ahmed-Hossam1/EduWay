// The images users upload (avatars, course images, lesson posters) → Supabase Storage, bucket "images"

// how wide each image is after compressImage() (bigger than what the page shows = wasted space)
export const AVATAR_MAX_WIDTH = 400;
export const COURSE_IMAGE_MAX_WIDTH = 1280; // course images + lesson posters

// what a user can pick, and what the bucket accepts (the bucket checks the same, see migration 20)
export const IMAGE_MIME_TYPES = ["image/webp", "image/jpeg", "image/png"];
export const MAX_IMAGE_SIZE = 4 * 1024 * 1024; // 4 MB, AFTER compressing (Vercel refuses more than 4.5 MB)

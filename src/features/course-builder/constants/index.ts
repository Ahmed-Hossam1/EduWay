
export const COURSE_LANGUAGES = ["English", "Arabic", "French", "Spanish", "German"] as const;

// one Stripe payment = one currency → only USD for now
export const COURSE_CURRENCIES = ["USD"] as const;

// the limits (the details schema and the form inputs use the same numbers)
export const MAX_TAGS = 10;
export const MAX_LIST_ITEMS = 10; // "what you'll learn" and "requirements"
export const MAX_PREREQUISITES = 5;

// Stripe can't charge less than $0.50
export const MIN_PAID_PRICE = 0.5;
export const MAX_PRICE = 999.99;

// Lesson videos on YouTube: the files a teacher can upload (the extension for the file picker + the type for the server)
export const LESSON_VIDEO_FORMATS = ["mp4", "mov", "webm", "mkv"];
export const LESSON_VIDEO_MIME_TYPES = ["video/mp4", "video/quicktime", "video/webm", "video/x-matroska"];
export const MAX_VIDEO_SIZE = 2_000_000_000; // 2 GB

// The resumable upload sends the file in pieces of this size.
// YouTube wants a multiple of 256 KB (except the last piece): 8 MB = 32 × 256 KB
export const VIDEO_CHUNK_SIZE = 8 * 1024 * 1024;

// Lesson posters (the picture before the video plays): "eduway/lesson-posters/<lesson id>" (Replace writes over it)
export const LESSON_POSTER_FOLDER = "eduway/lesson-posters";
export const LESSON_POSTER_FORMATS = ["jpg", "jpeg", "png", "webp"];
export const MAX_POSTER_SIZE = 5_000_000; // 5 MB

// Course images: a NEW name every upload ("eduway/course-thumbnails/<course id>-<time>"),
// so the live image changes only after "Save" (then the old one is deleted)
export const COURSE_THUMBNAIL_FOLDER = "eduway/course-thumbnails";

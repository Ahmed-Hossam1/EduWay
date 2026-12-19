import { z } from "zod";
import { LESSON_VIDEO_MIME_TYPES, MAX_VIDEO_SIZE } from "../constants";

// What the browser sends BEFORE a video upload (a lesson video or a course preview):
// only the file info — the file itself goes to YouTube, never to our server
export const videoUploadSessionSchema = z.object({
    fileName: z.string().min(1).max(255),
    fileSize: z
        .number()
        .int()
        .positive()
        .max(MAX_VIDEO_SIZE, `The video must be ${MAX_VIDEO_SIZE / 1_000_000_000} GB or less`),
    mimeType: z.string().refine((type) => LESSON_VIDEO_MIME_TYPES.includes(type), "This video format is not supported"),
});

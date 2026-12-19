import { createUploadSessionService } from "../services/curriculum";
import { useSaveLessonVideo } from "./useSaveLessonVideo";
import { useYouTubeVideoUpload } from "./useYouTubeVideoUpload";

/**
 * Upload the video of a lesson to YouTube (resumable, real progress), then save it for the lesson.
 * The upload itself is useYouTubeVideoUpload; this hook gives it the lesson's API calls.
 *
 *   const { upload, cancel, progress, isUploading, isSaving } = useUploadLessonVideo(lesson.id);
 *   upload(file);
 */
export const useUploadLessonVideo = (lessonId: string) => {
    const { mutate: saveLessonVideo, isPending: isSaving } = useSaveLessonVideo();

    const videoUpload = useYouTubeVideoUpload({
        target: `lesson:${lessonId}`,
        createSession: (file) => createUploadSessionService({ lessonId, file }),
        onUploaded: (videoId) => saveLessonVideo({ lessonId, videoId }),
    });

    return { ...videoUpload, isSaving };
};

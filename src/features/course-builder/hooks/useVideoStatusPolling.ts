import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { VideoStatus } from "@/features/courses/types";

const FIVE_SECONDS = 5 * 1000;

type VideoStatusPollingOptions = {
    queryKey: readonly unknown[]; // ["lesson-video-status", lessonId] / ["course-preview-status", courseId]
    status: VideoStatus | null; // the status the page has now (null = no video)
    getStatus: () => Promise<{ status: VideoStatus }>; // our API asks YouTube + saves the answer
};

/**
 * While a video (a lesson video / a course preview) is "processing": ask every 5 seconds
 * "did YouTube finish preparing it?" (YouTube has no webhook for this → our API asks YouTube each time).
 * The answer changes (ready / failed) → router.refresh() → the page shows the new state
 * (the page comes from the server, not React Query).
 *
 *   useVideoStatusPolling({
 *       queryKey: ["lesson-video-status", lesson.id],
 *       status: lesson.video_status,
 *       getStatus: () => getLessonVideoStatusService(lesson.id),
 *   });
 */
export const useVideoStatusPolling = ({ queryKey, status, getStatus }: VideoStatusPollingOptions) => {
    const router = useRouter();
    const isProcessing = status === "processing";

    const { data } = useQuery({
        queryKey,
        queryFn: getStatus,
        enabled: isProcessing, // only while it is being prepared
        refetchInterval: FIVE_SECONDS,
        staleTime: 0,
    });

    // the server says it is not processing anymore → load the page again (once: then isProcessing is false)
    useEffect(() => {
        if (isProcessing && data && data.status !== "processing") {
            router.refresh();
        }
    }, [isProcessing, data, router]);
};

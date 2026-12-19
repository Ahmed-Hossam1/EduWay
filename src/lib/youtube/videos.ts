import "server-only";
import { youtube_v3 } from "googleapis";
import { getYouTubeClient } from "./client";
import { getYouTubeConnection } from "./connection";
import { YouTubeVideoOwner, YouTubeVideoStatus } from "./types";

/**
 * Our videos on the platform YouTube channel: what they belong to, are they ours, are they ready, delete them.
 * Server only: it uses the channel connection (the refresh token never leaves the server).
 */

/**
 * The tag we write on every video we upload: "eduway-lesson-<lesson id>" / "eduway-course-<course id>".
 * Later the server checks the tag → a video uploaded for another lesson (or by somebody else) is refused.
 */
export const getVideoOwnerTag = (owner: YouTubeVideoOwner) =>
    owner.kind === "lesson" ? `eduway-lesson-${owner.lessonId}` : `eduway-course-${owner.courseId}`;

/**
 * What YouTube gets when the upload starts (the "snippet" + "status" of the new video):
 * Unlisted (only who has the link can watch it — our pages show it), not for kids, can be embedded,
 * and the owner tag above.
 *
 *   const requestBody = createVideoMetadata({ kind: "lesson", lessonId }, lesson.title);
 */
export function createVideoMetadata(owner: YouTubeVideoOwner, title: string): youtube_v3.Schema$Video {
    return {
        snippet: {
            title: title.slice(0, 100), // YouTube's limit
            description: "Uploaded by EduWay",
            tags: [getVideoOwnerTag(owner)],
        },
        status: {
            privacyStatus: "unlisted",
            selfDeclaredMadeForKids: false,
            embeddable: true,
        },
    };
}

// the HTTP status of a failed Google API call (googleapis puts it on the error), or undefined
function getErrorStatus(error: unknown) {
    if (error && typeof error === "object" && "status" in error && typeof error.status === "number") {
        return error.status;
    }
    return undefined;
}

// one video, with only the parts we read (null = no video with this id, or not visible to our channel)
async function findVideo(videoId: string) {
    const youtube = await getYouTubeClient();
    const { data } = await youtube.videos.list({
        id: [videoId],
        part: ["snippet", "status", "contentDetails"],
    });
    return data.items?.[0] ?? null;
}

/**
 * Is this video OURS and made for THIS lesson / course? (never trust a video id that comes from the browser)
 *   1- it exists   2- it is on the connected platform channel   3- it has the owner tag we wrote at upload
 */
export async function isOurVideoFor(videoId: string, owner: YouTubeVideoOwner): Promise<boolean> {
    const connection = await getYouTubeConnection();
    if (!connection.connected) return false;

    const video = await findVideo(videoId);
    if (!video) return false;

    const isOnOurChannel = video.snippet?.channelId === connection.channel.id;
    const hasOwnerTag = video.snippet?.tags?.includes(getVideoOwnerTag(owner)) ?? false;
    return isOnOurChannel && hasOwnerTag;
}

/**
 * Where is the video now? (asked again and again while it is "processing")
 *   uploadStatus "processed"                     → ready (+ its length, "PT14M38S": the database turns it into seconds)
 *   "rejected" / "failed" / "deleted" / no video → failed
 *   anything else ("uploaded")                   → still processing
 */
export async function getYouTubeVideoState(
    videoId: string,
): Promise<{ status: YouTubeVideoStatus; duration: string | null }> {
    const video = await findVideo(videoId);
    const uploadStatus = video?.status?.uploadStatus;

    if (!video || uploadStatus === "rejected" || uploadStatus === "failed" || uploadStatus === "deleted") {
        return { status: "failed", duration: null };
    }
    if (uploadStatus === "processed") {
        return { status: "ready", duration: video.contentDetails?.duration ?? null };
    }
    return { status: "processing", duration: null };
}

/**
 * Delete some videos from the channel. A failed delete is only logged (like the Cloudinary images):
 * the database change is already done, a leftover video must not break the request.
 * Already deleted on YouTube (404) → nothing to do.
 */
export async function deleteYouTubeVideos(videoIds: string[]) {
    if (videoIds.length === 0) return;

    const youtube = await getYouTubeClient();
    for (const videoId of videoIds) {
        try {
            await youtube.videos.delete({ id: videoId });
        } catch (error) {
            const status = getErrorStatus(error);
            if (status === 404) continue;
            console.error(`Couldn't delete the YouTube video ${videoId} (status ${status ?? "unknown"})`);
        }
    }
}

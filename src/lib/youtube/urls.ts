// YouTube links (safe in the browser: no secret here, only the public video id)

// a YouTube video id is always 11 characters: letters, numbers, "-" and "_" (the database checks the same)
const YOUTUBE_VIDEO_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;

export const isYouTubeVideoId = (value: unknown): value is string =>
    typeof value === "string" && YOUTUBE_VIDEO_ID_REGEX.test(value);

/**
 * The player link. youtube-nocookie.com = the privacy version of YouTube (no tracking cookies until play).
 * enablejsapi=1 → our page can talk to the player (the IFrame Player API: time → the 95% auto-complete)
 *
 *   getYouTubeEmbedUrl("tIpXQa3FSP8") → "https://www.youtube-nocookie.com/embed/tIpXQa3FSP8?rel=0&enablejsapi=1"
 */
export const getYouTubeEmbedUrl = (videoId: string) =>
    `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&enablejsapi=1`;

/**
 * The picture YouTube makes from the video (when the teacher has no poster).
 * hqdefault exists for every video (480×360); the sharper ones are missing for some videos.
 *
 *   getYouTubeThumbnailUrl("tIpXQa3FSP8") → "https://i.ytimg.com/vi/tIpXQa3FSP8/hqdefault.jpg"
 */
export const getYouTubeThumbnailUrl = (videoId: string) => `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

import "server-only";
import { getYouTubeAuth, YouTubeIntegrationError } from "./client";
import { YouTubeVideoOwner } from "./types";
import { createVideoMetadata } from "./videos";

// YouTube's "start a resumable upload" endpoint (the file itself is NOT sent here)
const RESUMABLE_UPLOAD_URL = "https://www.googleapis.com/upload/youtube/v3/videos";

type UploadSessionInput = {
    owner: YouTubeVideoOwner; // what the video is for → its tag (checked again after the upload)
    title: string; // the video title on YouTube (from OUR database, not from the browser)
    fileSize: number; // bytes
    mimeType: string; // "video/mp4"
    origin: string; // our site ("https://eduway-one.vercel.app") → YouTube lets THIS site send the file (CORS)
};

/**
 * Step 1 of a resumable upload: tell YouTube "a video is coming" (its info + size + type).
 * YouTube answers with an upload URL in the "Location" header:
 *   - the browser sends the file pieces to it directly (our server never receives the file → no size limit here)
 *   - it works for ONE video only, on OUR channel, for about a week → it is safe to give to the browser
 *   - it is not a token: the refresh / access tokens never leave the server (auth.request adds them)
 *
 *   const uploadUrl = await createResumableUploadSession({ owner, title, fileSize, mimeType, origin });
 */
export async function createResumableUploadSession(input: UploadSessionInput): Promise<string> {
    const auth = await getYouTubeAuth();

    const response = await auth.request({
        url: RESUMABLE_UPLOAD_URL,
        method: "POST",
        params: { uploadType: "resumable", part: "snippet,status" },
        headers: {
            "Content-Type": "application/json; charset=UTF-8",
            "X-Upload-Content-Type": input.mimeType,
            "X-Upload-Content-Length": String(input.fileSize),
            Origin: input.origin,
        },
        data: createVideoMetadata(input.owner, input.title),
    });

    const uploadUrl = response.headers.get("location");
    if (!uploadUrl) {
        throw new YouTubeIntegrationError("YouTube did not return an upload URL.", "oauth_failed", 502);
    }
    return uploadUrl;
}

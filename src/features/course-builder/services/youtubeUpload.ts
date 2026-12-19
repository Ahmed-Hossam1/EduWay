import axios from "axios";
import { VIDEO_CHUNK_SIZE } from "../constants";

/**
 * The browser side of the YouTube resumable upload: send the file in pieces to the upload URL our API opened.
 * (plain axios, not apiClient: this URL is YouTube's, not our API)
 *
 * The rules of a resumable upload:
 *   PUT one piece + "Content-Range: bytes 0-8388607/48000000"
 *     → 308 = "got it, send the next one" + "Range: bytes=0-8388607" (what YouTube has so far)
 *     → 200 / 201 = the last piece arrived: the body is the new video ({ id: "tIpXQa3FSP8", ... })
 *   PUT nothing + "Content-Range: bytes * /48000000" → the same answers → "where did we stop?"
 * Here 308 is NOT a redirect: it means "Resume Incomplete".
 */

// Where the upload is now: more to send (from nextByte), or finished (the YouTube video id)
export type UploadPosition = { done: false; nextByte: number } | { done: true; videoId: string };

// 308 and 2xx are both normal answers here (axios throws for everything else → the hook decides)
const isUploadAnswer = (status: number) => status === 308 || (status >= 200 && status < 300);

// "bytes=0-25165823" → the next byte to send is 25165824 | no Range header → YouTube has nothing yet → 0
const getNextByte = (rangeHeader: unknown) => {
    if (typeof rangeHeader !== "string") return 0;
    const lastByte = Number(rangeHeader.split("-")[1]);
    return Number.isFinite(lastByte) ? lastByte + 1 : 0;
};

// one answer of YouTube → where we are
const toUploadPosition = (status: number, rangeHeader: unknown, body: unknown): UploadPosition => {
    if (status === 308) return { done: false, nextByte: getNextByte(rangeHeader) };

    const videoId = body && typeof body === "object" && "id" in body ? body.id : null;
    if (typeof videoId !== "string") throw new Error("YouTube finished the upload without a video id");
    return { done: true, videoId };
};

type UploadChunkInput = {
    uploadUrl: string;
    file: File;
    start: number; // the first byte of this piece
    signal: AbortSignal; // "Cancel"
    onProgress: (uploadedBytes: number) => void; // bytes of the WHOLE file that went out so far
};

/**
 * Send ONE piece of the file: from `start`, VIDEO_CHUNK_SIZE bytes (or what is left).
 * → { done: false, nextByte } (send the next piece from there) | { done: true, videoId }
 */
export async function uploadVideoChunk({ uploadUrl, file, start, signal, onProgress }: UploadChunkInput) {
    const end = Math.min(start + VIDEO_CHUNK_SIZE, file.size); // not included

    const response = await axios.put(uploadUrl, file.slice(start, end), {
        headers: { "Content-Range": `bytes ${start}-${end - 1}/${file.size}` },
        signal,
        validateStatus: isUploadAnswer,
        // real progress inside this piece (the browser counts the bytes it sent)
        onUploadProgress: (event) => onProgress(start + event.loaded),
    });

    return toUploadPosition(response.status, response.headers["range"], response.data);
}

/**
 * "Where did we stop?" — after the internet came back, or after a page refresh.
 * Sends no bytes: YouTube answers with what it already has (or the video, when everything arrived).
 */
export async function getUploadPosition(uploadUrl: string, fileSize: number, signal: AbortSignal) {
    const response = await axios.put(uploadUrl, null, {
        headers: { "Content-Range": `bytes */${fileSize}` },
        signal,
        validateStatus: isUploadAnswer,
    });

    return toUploadPosition(response.status, response.headers["range"], response.data);
}

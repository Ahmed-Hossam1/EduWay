import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/axios/getErrorMessage";
import { getUploadPosition, uploadVideoChunk, UploadPosition } from "../services/youtubeUpload";

const MAX_RETRIES = 5; // the internet is down → try again after 2, 4, 8, 16, 32 seconds, then stop
const ONE_DAY = 24 * 60 * 60 * 1000; // how long an unfinished upload is remembered (YouTube keeps it ~1 week)

// ---------- the unfinished upload, remembered in the browser (refresh / closed page → continue) ----------

// the same target (a lesson / a course preview) + the same file (name, size, last change) → the same upload
const getSavedUploadKey = (target: string, file: File) =>
    `eduway-upload:${target}:${file.name}:${file.size}:${file.lastModified}`;

// the remembered upload URL, or null (none / older than one day / the browser blocks localStorage)
function readSavedUpload(key: string): string | null {
    try {
        const saved = JSON.parse(localStorage.getItem(key) ?? "null");
        if (!saved || typeof saved.uploadUrl !== "string" || Date.now() > saved.expiresAt) {
            localStorage.removeItem(key);
            return null;
        }
        return saved.uploadUrl;
    } catch {
        return null;
    }
}

function saveUpload(key: string, uploadUrl: string) {
    try {
        localStorage.setItem(key, JSON.stringify({ uploadUrl, expiresAt: Date.now() + ONE_DAY }));
    } catch {
        // no localStorage (private window...) → the upload still works, it just can't continue after a refresh
    }
}

function forgetUpload(key: string) {
    try {
        localStorage.removeItem(key);
    } catch {
        // nothing to forget
    }
}

// ---------- small helpers ----------

// wait some milliseconds, but stop right away when the upload is stopped
const waitFor = (milliseconds: number, signal: AbortSignal) =>
    new Promise<void>((resolve, reject) => {
        const timer = setTimeout(resolve, milliseconds);
        signal.addEventListener("abort", () => {
            clearTimeout(timer);
            reject(new DOMException("Upload cancelled", "AbortError"));
        });
    });

// YouTube forgot this upload (too old / not found) → it can't continue, it must start again
const isExpiredUpload = (error: unknown) =>
    axios.isAxiosError(error) && (error.response?.status === 404 || error.response?.status === 410);

// the internet / YouTube had a problem for a moment → worth trying again
// (no answer at all, a timeout, "too many requests", or a YouTube server error)
const isTemporaryError = (error: unknown) => {
    if (!axios.isAxiosError(error)) return false;
    const status = error.response?.status;
    return status === undefined || status === 408 || status === 429 || status >= 500;
};

type YouTubeVideoUploadOptions = {
    target: string; // what the video is for: "lesson:<id>" / "course-preview:<id>" (remembers its upload)
    createSession: (file: File) => Promise<{ uploadUrl: string }>; // our API opens the upload on YouTube
    onUploaded: (videoId: string) => void; // YouTube has the whole file → our API checks + saves it
};

/**
 * Upload a video to the platform YouTube channel in pieces (resumable), with real progress.
 * Used by useUploadLessonVideo and useUploadCoursePreview (each gives its own API calls).
 *   1- an unfinished upload of THIS file (refresh, closed page, lost internet) → continue it from where it stopped
 *      else → createSession() (our API opens a new upload → uploadUrl), remembered for one day
 *   2- send the pieces; the internet drops → wait, ask YouTube "where did we stop?", continue from there
 *   3- the last piece → YouTube gives the video id → onUploaded(videoId)
 *
 *   const { upload, cancel, progress, isUploading } = useYouTubeVideoUpload({ target, createSession, onUploaded });
 *   upload(file);
 */
export const useYouTubeVideoUpload = ({ target, createSession, onUploaded }: YouTubeVideoUploadOptions) => {
    const [progress, setProgress] = useState(0); // 0 → 100
    const [isUploading, setIsUploading] = useState(false);
    const controllerRef = useRef<AbortController | null>(null);
    const cancelledByUserRef = useRef(false); // "Cancel" (forget the upload) ≠ leaving the page (keep it)

    // leaving the page stops the upload (it is remembered: picking the same file again continues it)
    useEffect(() => {
        return () => controllerRef.current?.abort();
    }, []);

    const upload = async (file: File) => {
        const controller = new AbortController();
        controllerRef.current = controller;
        cancelledByUserRef.current = false;
        const { signal } = controller;
        const savedKey = getSavedUploadKey(target, file);
        const toPercent = (bytes: number) => Math.min(100, Math.round((bytes / file.size) * 100));

        setProgress(0);
        setIsUploading(true);

        try {
            // 1- continue an unfinished upload of this file, or start a new one
            let uploadUrl = readSavedUpload(savedKey);
            let position: UploadPosition = { done: false, nextByte: 0 };

            if (uploadUrl) {
                try {
                    position = await getUploadPosition(uploadUrl, file.size, signal);
                    if (!position.done) toast.info(`Continuing your upload from ${toPercent(position.nextByte)}%`);
                } catch (error) {
                    if (signal.aborted) throw error;
                    uploadUrl = null; // YouTube forgot it → start again
                }
            }

            if (!uploadUrl) {
                const session = await createSession(file);
                uploadUrl = session.uploadUrl;
                saveUpload(savedKey, uploadUrl);
            }

            // 2- send the pieces until YouTube has the whole file
            let failures = 0;
            let mustAskPosition = false;

            while (!position.done) {
                try {
                    if (mustAskPosition) {
                        // after a problem: ask YouTube what it really has (a piece may have arrived halfway)
                        position = await getUploadPosition(uploadUrl, file.size, signal);
                        mustAskPosition = false;
                    } else {
                        position = await uploadVideoChunk({
                            uploadUrl,
                            file,
                            start: position.nextByte,
                            signal,
                            onProgress: (bytes) => setProgress(toPercent(bytes)),
                        });
                        failures = 0;
                    }

                    if (!position.done) setProgress(toPercent(position.nextByte));
                } catch (error) {
                    if (signal.aborted || !isTemporaryError(error)) throw error;

                    failures += 1;
                    if (failures > MAX_RETRIES) throw error;

                    await waitFor(2000 * 2 ** (failures - 1), signal); // 2s, 4s, 8s, 16s, 32s
                    mustAskPosition = true;
                }
            }

            // 3- YouTube has the whole file → our API checks the video + saves it
            setProgress(100);
            forgetUpload(savedKey);
            onUploaded(position.videoId);
        } catch (error) {
            if (signal.aborted) {
                // "Cancel" → start from zero next time | the page was left → keep it (same file = continue)
                if (cancelledByUserRef.current) {
                    forgetUpload(savedKey);
                    toast.info("Upload cancelled");
                }
                return;
            }

            if (isExpiredUpload(error)) {
                forgetUpload(savedKey);
                toast.error("This upload expired. Please upload the video again.");
            } else if (isTemporaryError(error)) {
                // still remembered → picking the same file again continues from here
                toast.error("The upload stopped (connection problem). Pick the same file again to continue.");
            } else if (!axios.isAxiosError(error) || error.config?.url?.startsWith("/")) {
                // our API refused (the file, the lesson, the channel...) → its message
                toast.error(getErrorMessage(error, "Couldn't start the upload"));
            } else {
                forgetUpload(savedKey);
                toast.error("YouTube refused the upload. Please try again.");
            }
            console.error("YouTube video upload error:", error);
        } finally {
            setIsUploading(false);
            controllerRef.current = null;
        }
    };

    const cancel = () => {
        cancelledByUserRef.current = true;
        controllerRef.current?.abort();
    };

    return { upload, cancel, progress, isUploading };
};

import { useState } from "react";
import { toast } from "sonner";
import { sendCV } from "../services/cv";
import type { FileUploadStatus } from "../types";
import { getFileKind } from "../utils";

// Picks a CV and uploads it: the file, its status and the real percent, ready for <FileCard />
export function useUploadCV() {
    const [file, setFile] = useState<File | null>(null);
    const [status, setStatus] = useState<FileUploadStatus>("uploading");
    const [progress, setProgress] = useState<number | null>(null); // null = we don't know it yet

    const uploadCV = async (picked: File) => {
        // 1- not a CV → stop here
        if (getFileKind(picked.name) === "other") {
            toast.error("Please choose a PDF or DOCX file");
            return;
        }

        // 2- show the card BEFORE the upload, from zero (a second file must not start from 100)
        setFile(picked);
        setStatus("uploading");
        setProgress(null);

        // 3- send it, then wait for the answer of the server
        try {
            await sendCV(picked, setProgress);
            setStatus("ready");
        } catch (error) {
            console.error("Upload CV error:", error);
            setStatus("failed");
        }
    };

    return { file, status, progress, uploadCV };
}

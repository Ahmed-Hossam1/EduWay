"use client";

import { useState } from "react";
import { FileCard } from "@/features/files/components/FileCard";
import { FileDropzone } from "@/features/files/components/FileDropzone";
import type { FileKind, FileUploadStatus } from "@/features/files/types";
import { getFileKind } from "@/features/files/utils";

export default function TestPage() {
    const [file, setFile] = useState<File | undefined>(undefined)
    const [status, setStatus] = useState<"success" | "failed">()
    const [progress, setProgress] = useState<number>()


    const handlePick = (picked: File) => {
        console.log("uploading");
        setFile(picked);
        // TODO: your upload here → then setStatus("ready") or setStatus("failed")
    };

    return (
        <main className="mx-auto w-full max-w-xl space-y-4 p-6">
            <FileDropzone onPick  = {handlePick}  />
            {
                file && (

                    <FileCard
                        name={file.name}
                        size={`${file.size} bytes`} // TODO: formatFileSize(file.size)
                        kind={getFileKind(file.name)}
                        status={"ready"}
                    />
                )
            }
        </main>
    );
}
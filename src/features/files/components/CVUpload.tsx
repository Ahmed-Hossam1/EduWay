import type { useUploadCV } from "../hooks/useUploadCV";
import { getFileKind } from "../utils";
import { FileCard } from "./FileCard";
import { FileDropzone } from "./FileDropzone";

// What useUploadCV returns. The parent calls the hook → the CV stays when this component is hidden (another step)
type CVUploadProps = ReturnType<typeof useUploadCV>;

export function CVUpload({ file, status, progress, uploadCV }: CVUploadProps) {
    return (
        <div className="space-y-4">
            <FileDropzone
                onPick={uploadCV}
                accept=".pdf,.docx"
                hint="PDF or DOCX (optional)"
                disabled={file !== null && status === "uploading"}
            />

            {file && (
                <FileCard
                    name={file.name}
                    size={`${file.size} bytes`} // TODO: formatFileSize(file.size)
                    kind={getFileKind(file.name)}
                    status={status}
                    progress={progress}
                />
            )}
        </div>
    );
}

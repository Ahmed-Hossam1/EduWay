// What a file is, for the icon. Many extensions can be ONE kind: "doc" and "docx" → "word"
export type FileKind =
    | "pdf"
    | "word"
    | "excel"
    | "powerpoint"
    | "image"
    | "video"
    | "audio"
    | "archive"
    | "code"
    | "text"
    | "other"; // an extension we don't know

export type FileUploadStatus = "uploading" | "ready" | "failed";

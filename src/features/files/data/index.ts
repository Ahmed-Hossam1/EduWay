import type { FileKind } from "../types";

type FileKindStyle = {
    label: string; // under the file name: "PDF document"
    badge: string; // on the icon, 4 letters at most
    color: string; // the badge, and the page behind it (the page uses the same color, lighter)
};

// How every kind looks. A new kind = one line in FileKind (types) + one line here
export const FILE_KIND_STYLES: Record<string | FileKind, FileKindStyle> = {
    pdf: { label: "PDF document", badge: "PDF", color: "text-red-600" },
    word: { label: "Word document", badge: "DOC", color: "text-blue-600" },
    excel: { label: "Excel sheet", badge: "XLS", color: "text-emerald-700" },
    powerpoint: { label: "PowerPoint slides", badge: "PPT", color: "text-orange-700" },
    image: { label: "Image", badge: "IMG", color: "text-violet-600" },
    video: { label: "Video", badge: "VID", color: "text-pink-600" },
    audio: { label: "Audio", badge: "AUD", color: "text-cyan-700" },
    archive: { label: "Compressed file", badge: "ZIP", color: "text-amber-700" },
    code: { label: "Code file", badge: "CODE", color: "text-indigo-600" },
    text: { label: "Text file", badge: "TXT", color: "text-slate-600" },
    other: { label: "File", badge: "FILE", color: "text-zinc-500" },
};

// data/index.ts
// The extension of the file (small letters, without the dot) → its kind. Not here = "other" (getFileKind)
export const EXTENSION_TO_KIND: Record<string, FileKind | undefined> = {
    pdf: "pdf",

    doc: "word",
    docx: "word",
    odt: "word",
    rtf: "word",

    xls: "excel",
    xlsx: "excel",
    ods: "excel",
    csv: "excel",

    ppt: "powerpoint",
    pptx: "powerpoint",
    odp: "powerpoint",

    png: "image",
    jpg: "image",
    jpeg: "image",
    webp: "image",
    gif: "image",
    svg: "image",
    avif: "image",
    heic: "image", // iPhone photos

    mp4: "video",
    mov: "video",
    webm: "video",
    mkv: "video",
    avi: "video",

    mp3: "audio",
    wav: "audio",
    m4a: "audio",
    ogg: "audio",
    aac: "audio",
    flac: "audio",

    zip: "archive",
    rar: "archive",
    "7z": "archive", // starts with a number → needs the quotes
    tar: "archive",
    gz: "archive",

    js: "code",
    jsx: "code",
    ts: "code", // TypeScript (not the old .ts video)
    tsx: "code",
    html: "code",
    css: "code",
    json: "code",
    sql: "code",
    py: "code",
    java: "code",
    php: "code",
    c: "code",
    cpp: "code",
    cs: "code",

    txt: "text",
    md: "text",
};

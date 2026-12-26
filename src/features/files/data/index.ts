import type { FileKind } from "../types";

type FileKindStyle = {
    label: string; // under the file name: "PDF document"
    badge: string; // on the icon, 4 letters at most
    color: string; // the badge, and the page behind it (the page uses the same color, lighter)
};

// How every kind looks. A new kind = one line in FileKind (types) + one line here
export const FILE_KIND_STYLES: Record<FileKind, FileKindStyle> = {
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

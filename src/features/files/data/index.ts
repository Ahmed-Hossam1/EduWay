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
    other: { label: "File", badge: "FILE", color: "text-zinc-500" },
};

// The extensions we accept as a CV (we can read their text later) → their kind. Not here = "other" (getFileKind)
// No "doc": the old Word format, most parsers read only "docx"
export const EXTENSION_TO_KIND: Record<string, FileKind | undefined> = {
    pdf: "pdf",
    docx: "word",
};

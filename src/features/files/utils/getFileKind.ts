import { EXTENSION_TO_KIND } from "../data";
import type { FileKind } from "../types";

/**
 * The kind of a file from its NAME (file.type is a MIME type, not the extension).
 *
 * @example
 * getFileKind("lesson.v2.PDF") // "pdf"
 * getFileKind("notes.docx")    // "word"
 * getFileKind("README")        // "other" (no extension)
 */
export function getFileKind(fileName: string): FileKind {
    const extension = fileName.split(".").pop()?.toLowerCase() ?? "";
    return EXTENSION_TO_KIND[extension] ?? "other";
}

import { EXTENSION_TO_KIND } from "../data";
import { FileKind } from "../types";

// utils/getFileKind.ts
export function getFileKind(fileName: string): FileKind {
    const extension = fileName.split(".").pop()?.toLowerCase() ?? "";
    return EXTENSION_TO_KIND[extension] ?? "other";
}
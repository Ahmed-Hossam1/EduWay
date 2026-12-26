import { cn } from "@/lib/utils";
import { FILE_KIND_STYLES } from "../data";
import type { FileKind } from "../types";

type FileIconProps = {
    kind: FileKind;
    className?: string; // the size, "h-12 w-10" by default
};

/**
 * The icon of a file: a page with a folded corner + a colored badge (PDF, DOC, XLS...).
 * Everything is drawn with "currentColor" → the color comes from FILE_KIND_STYLES.
 *
 *   <FileIcon kind="pdf" />
 */
export function FileIcon({ kind, className }: FileIconProps) {
    const { badge, color } = FILE_KIND_STYLES[kind];

    return (
        <svg viewBox="0 0 40 48" className={cn("h-12 w-10 shrink-0", color, className)} aria-hidden="true">
            {/* 1- the page, without its top right corner */}
            <path
                d="M6 1h19l12 12v30a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V5a4 4 0 0 1 4-4Z"
                className="fill-current/10 stroke-current/40"
                strokeWidth="1.5"
            />
            {/* 2- the folded corner */}
            <path d="M25 1v8a4 4 0 0 0 4 4h8Z" className="fill-current/40" />
            {/* 3- the badge */}
            <rect x="2" y="24" width="35" height="14" className="fill-current" />
            <text x="19.5" y="34.5" textAnchor="middle" className="fill-white text-[10px] font-bold">
                {badge}
            </text>
        </svg>
    );
}

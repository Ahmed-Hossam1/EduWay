import { Loader2, RotateCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { FILE_KIND_STYLES } from "../data";
import type { FileKind, FileUploadStatus } from "../types";
import { FileIcon } from "./FileIcon";

type FileCardProps = {
    name: string; // "lesson-1.pdf"
    size: string; // ready to show: "2.4 MB"
    kind: FileKind; // which icon
    status: FileUploadStatus;
    progress?: number | null; // 0 → 100 while uploading, null = we don't know it (only the spinner, no bar)
    url?: string; // ready + url → the name opens the file in a new tab
    onRemove?: () => void; // the X: cancel while uploading, remove after it
    onRetry?: () => void; // failed → "Try again"
};

/**
 * One file:
 *   uploading → a grey icon that gets its color from the bottom up with the REAL progress + a bar + the %
 *   ready     → the icon in full color + the kind and the size, the name opens the file
 *   failed    → a grey icon + "Upload failed" + "Try again"
 */
export function FileCard({ name, size, kind, status, progress = null, url, onRemove, onRetry }: FileCardProps) {
    const isUploading = status === "uploading";
    const isFailed = status === "failed";

    // how much of the icon has its color, from the bottom: ready = all of it, failed = nothing
    const colored = status === "ready" ? 100 : isUploading ? (progress ?? 0) : 0;

    return (
        <div
            className={cn(
                "flex items-center gap-4 rounded-xl border border-border bg-card p-4",
                isFailed && "border-destructive/40",
            )}
        >
            {/* 1- the icon: a grey one, and the colored one over it (clipPath hides its top part) */}
            <div className="relative shrink-0">
                <FileIcon kind={kind} className="opacity-40 grayscale" />
                <div
                    className="absolute inset-0 transition-[clip-path] duration-300 ease-out"
                    style={{ clipPath: `inset(${100 - colored}% 0 0 0)` }}
                >
                    <FileIcon kind={kind} />
                </div>
            </div>

            {/* 2- the name + what is happening */}
            <div className="min-w-0 flex-1 space-y-1">
                {status === "ready" && url ? (
                    <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={name}
                        className="block truncate text-sm font-semibold hover:text-primary hover:underline"
                    >
                        {name}
                    </a>
                ) : (
                    <p className="truncate text-sm font-semibold" title={name}>
                        {name}
                    </p>
                )}

                {isUploading ? (
                    <>
                        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Loader2 className="size-3 animate-spin" />
                            Uploading...
                            {progress !== null && <span className="ml-auto tabular-nums">{progress}%</span>}
                        </p>
                        {progress !== null && <Progress value={progress} aria-label={`Uploading ${name}`} />}
                    </>
                ) : isFailed ? (
                    <p className="text-xs text-destructive">Upload failed</p>
                ) : (
                    <p className="text-xs text-muted-foreground">
                        {FILE_KIND_STYLES[kind].label} · {size}
                    </p>
                )}
            </div>

            {/* 3- the buttons */}
            {isFailed && onRetry && (
                <Button variant="outline" size="sm" onClick={onRetry}>
                    <RotateCw />
                    Try again
                </Button>
            )}
            {onRemove && (
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label={isUploading ? `Cancel the upload of ${name}` : `Remove ${name}`}
                    onClick={onRemove}
                    className="text-muted-foreground hover:text-destructive"
                >
                    <X />
                </Button>
            )}
        </div>
    );
}

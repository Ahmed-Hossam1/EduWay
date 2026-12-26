"use client";

import { ChangeEvent, DragEvent, useRef, useState } from "react";
import { UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { cn } from "@/lib/utils";

type FileDropzoneProps = {
    onPick: (file: File) => void; // the picked / dropped file (not checked, not uploaded)
    hint?: string; // "PDF, Word or Excel, up to 10 MB"
    accept?: string; // ".pdf,.docx" → only a filter of the file picker, a dropped file can be anything
    disabled?: boolean;
};

/**
 * The box to drop a file on, or to choose one with the button. It only picks the file:
 * the checks and the upload are in onPick.
 *
 *   <FileDropzone onPick={handlePick} hint="PDF, Word or Excel, up to 10 MB" />
 */
export function FileDropzone({ onPick, hint, accept, disabled }: FileDropzoneProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [isDragging, setIsDragging] = useState(false); // a file is over the box → the box lights up

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = ""; // the same file can be picked again
        if (file) onPick(file);
    };

    // without preventDefault the browser opens the file and leaves our page
    const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        if (!disabled) setIsDragging(true);
    };

    const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
        // moving over the button inside the box is also a "leave" → we are still in the box
        if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
        setIsDragging(false);
    };

    const handleDrop = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragging(false);
        const file = event.dataTransfer.files[0];
        if (file && !disabled) onPick(file);
    };

    return (
        <Empty
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
                "border-2 border-border bg-muted/30 py-10 transition-colors",
                isDragging && "border-primary bg-primary/5",
                disabled && "opacity-60",
            )}
        >
            <EmptyHeader>
                <EmptyMedia variant="icon" className="size-12 rounded-xl bg-primary/10 text-primary">
                    <UploadCloud className="size-6" />
                </EmptyMedia>
                <EmptyTitle className="text-base">{isDragging ? "Drop it here" : "Drag a file here"}</EmptyTitle>
                {hint && <EmptyDescription>{hint}</EmptyDescription>}
            </EmptyHeader>

            <input
                ref={inputRef}
                type="file"
                accept={accept}
                className="hidden"
                aria-label="Choose a file"
                onChange={handleChange}
            />
            <Button variant="outline" size="lg" disabled={disabled} onClick={() => inputRef.current?.click()}>
                Choose file
            </Button>
        </Empty>
    );
}

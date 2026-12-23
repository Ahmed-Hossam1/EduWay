import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import z from "zod";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

// "2026-10-22T10:00:00Z" → "5 minutes ago" / "yesterday" / "3 days ago"
const relativeTimeFormatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

export function timeAgo(date: string): string {
    const seconds = Math.round((new Date(date).getTime() - Date.now()) / 1000); // negative = in the past

    const minutes = Math.round(seconds / 60);
    const hours = Math.round(seconds / 3600);
    const days = Math.round(seconds / 86400);

    if (Math.abs(seconds) < 60) return "just now";
    if (Math.abs(minutes) < 60) return relativeTimeFormatter.format(minutes, "minute");
    if (Math.abs(hours) < 24) return relativeTimeFormatter.format(hours, "hour");
    if (Math.abs(days) < 30) return relativeTimeFormatter.format(days, "day");

    return new Date(date).toLocaleDateString("en", { day: "numeric", month: "short" });
}

/**
 * Reads the search params of a page with its zod schema.
 * A broken URL (?page=abc, ?sort=xyz) → the schema defaults instead of a crash.
 * The result keeps the schema's type (z.infer), so the page gets typed values.
 *
 *   const query = parseSearchParams(coursesQuerySchema, await searchParams);
 */
export function parseSearchParams<T extends z.ZodType>(schema: T, params: unknown): z.infer<T> {
    const parsed = schema.safeParse(params);
    return parsed.success ? parsed.data : schema.parse({});
}

/**
 * Calculates the new size of an image: at most maxWidth wide, with the SAME shape (it never stretches).
 * An image that is already small keeps its size (it is never made bigger).
 *
 * @param width    the width of the original image, in pixels
 * @param height   the height of the original image, in pixels
 * @param maxWidth the widest image we keep, in pixels
 * @returns the new width and height, in whole pixels
 *
 * @example
 * getSize(4000, 3000, 1280) // { width: 1280, height: 960 }   big image → smaller
 * getSize(3000, 4000, 1280) // { width: 1280, height: 1707 }  tall image → same shape
 * getSize(800, 600, 1280)   // { width: 800, height: 600 }    small image → no change
 */
function getSize(width: number, height: number, maxWidth: number): { width: number, height: number } {
    // 1- scale = new ÷ old = "how much of the old size do we keep?"
    //    1280 ÷ 4000 = 0.32  (the new image is 32% of the old one)
    //    1280 ÷ 800  = 1.6   (this would make it BIGGER → we don't want that)
    // 2- Math.min takes the smaller number, so the scale is never more than 1 (100%)
    //    Math.min(1, 0.32) → 0.32  make it smaller
    //    Math.min(1, 1.6)  → 1     keep it as it is
    const scale = Math.min(1, maxWidth / width)

    // 3- the SAME scale for both sides → the shape doesn't change
    //    width  = 4000 × 0.32 = 1280
    //    height = 3000 × 0.32 = 960
    // 4- Math.round: there is no half pixel (1706.67 → 1707)
    return { width: Math.round(width * scale), height: Math.round(height * scale) }
}

/**
 * Turns what is drawn on a canvas into a WebP file (a Blob = the file bytes + their type, without a name).
 * canvas.toBlob() is an old callback function → it is wrapped in a Promise, so we can use await.
 *
 * @param canvas  the canvas with the image already drawn on it
 * @param quality from 0 (smallest file) to 1 (best quality), 0.8 by default
 * @returns a Promise with the Blob (it fails when the browser can't convert the canvas)
 *
 * @example
 * const blob = await canvasToWebp(canvas)      // Blob { type: "image/webp", size: 61440 }
 * const small = await canvasToWebp(canvas, 0.5) // smaller file, lower quality
 */
function canvasToWebp(canvas: HTMLCanvasElement, quality: number = 0.8): Promise<Blob> {

    // 1- return the Promise right away: Promise { <pending> } (await waits for it)
    return new Promise((resolve, reject) => {
        // 2- the browser converts the canvas, then IT calls our function with the result
        canvas.toBlob((blob) => {
            // 3- blob = Blob → resolve: await gets the blob
            //    blob = null → reject: await throws an error
            if (blob) resolve(blob)
            else reject(new Error("Could not convert the image to WebP"))
        }, "image/webp", quality)
    })
}

/**
 * Makes an image smaller before the upload: at most maxWidth wide + converted to WebP.
 * Returns the ORIGINAL file when the result is not better (no WebP support, or a bigger file).
 * Browser only (it uses document) → call it from a client component or a hook, not from an API route.
 *
 * @param file     the image the user picked (<input type="file">)
 * @param maxWidth the widest image we keep: AVATAR_MAX_WIDTH / COURSE_IMAGE_MAX_WIDTH (constants/images)
 * @param quality  from 0 (smallest file) to 1 (best quality), 0.8 by default
 * @returns a Promise with the file to upload
 *
 * @example
 * const file = event.target.files?.[0]        // File { name: "photo.jpg",  type: "image/jpeg", size: 393954 }
 * if (!file) return
 * const compressed = await compressImage(file, 1280) // File { name: "photo.webp", type: "image/webp", size: 61440 }
 */
export async function compressImage(file: File, maxWidth: number, quality: number = 0.8): Promise<File> {
    // 1- open the file: compressed bytes → real pixels (we need the pixels to draw them, and their size)
    //    from File        { name: "photo.jpg", type: "image/jpeg", size: 393954 }
    //    to   ImageBitmap { width: 2400, height: 1800 }
    const bitImage = await createImageBitmap(file)

    // 2- the new size: 2400 × 1800 → 1280 × 960 (maxWidth = 1280)
    const { width, height } = getSize(bitImage.width, bitImage.height, maxWidth)

    // 3- an empty paper with the new size (in memory only, the user never sees it)
    //    without a size it stays 300 × 150 → the image is cut
    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height

    // 4- "2d" = the normal drawing pen ("webgl" = the 3D one), null when the browser can't give it
    const context = canvas.getContext("2d")
    if (!context) throw new Error("context not found")

    // 5- draw the image on the paper → the RESIZE happens here
    //    drawImage(what?, start x, start y, draw it this wide, this high)
    context.drawImage(bitImage, 0, 0, width, height)
    bitImage.close() // the drawing is done → free the memory of the big image

    // 6- the drawing → a WebP file → the COMPRESSION happens here
    //    Blob { type: "image/webp", size: 61440 }
    const blob = await canvasToWebp(canvas, quality)

    // 7- is the result really better? if not → upload the original
    //    type is not webp → this browser can't write WebP (it gives a PNG, without any error)
    //    size >= original → the image was already well compressed
    if (blob.type !== "image/webp" || blob.size >= file.size) return file

    // 8- a Blob has no name → take the old name and change its extension
    //    /\.[^.]+$/ = the last dot + everything after it
    //    "my.photo.jpg" → "my.photo" → "my.photo.webp"
    const name = file.name.replace(/\.[^.]+$/, "") + ".webp";

    // 9- Blob + name = File, ready to upload
    //    File { name: "photo.webp", type: "image/webp", size: 61440 }
    return new File([blob], name, { type: "image/webp" });
}

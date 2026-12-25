/**
 * Is this link a picked image that is NOT uploaded yet? (a temporary link made by URL.createObjectURL)
 * It works only in the browser tab that made it → it must never be saved in the database.
 *
 * @example
 * isPickedImage("blob:http://localhost:3000/3f1c...")     // true  → upload it on save
 * isPickedImage("https://xyz.supabase.co/.../1.webp")     // false → already uploaded
 */
export const isPickedImage = (url: string | null) => url?.startsWith("blob:");

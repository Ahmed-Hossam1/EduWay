import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/authorization/requireAdmin";
import { getYouTubeConnection } from "@/lib/youtube/connection";

/**
 * GET /api/youtube/status
 * Returns public YouTube channel connection status for the Admin dashboard.
 * Never returns tokens, secrets, or encryption keys.
 */
export async function GET() {
    const admin = await requireAdmin();
    if (!admin.ok) {
        return admin.response;
    }

    try {
        const status = await getYouTubeConnection();
        return NextResponse.json(status, {
            status: 200,
            headers: { "Cache-Control": "no-store" },
        });
    } catch (error) {
        console.error(
            "YouTube status error:",
            error instanceof Error ? error.message : "Unknown error",
        );
        return NextResponse.json({ message: "Failed to load YouTube connection status" }, { status: 500 });
    }
}

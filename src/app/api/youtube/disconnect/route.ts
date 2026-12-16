import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, verifySameOriginRequest } from "@/lib/authorization/requireAdmin";
import { deleteYouTubeConnection } from "@/lib/youtube/connection";

async function handleDisconnect(request: NextRequest) {
    const csrfError = verifySameOriginRequest(request);
    if (csrfError) {
        return csrfError;
    }

    const admin = await requireAdmin();
    if (!admin.ok) {
        return admin.response;
    }

    try {
        await deleteYouTubeConnection();
        return NextResponse.json(
            {
                connected: false,
                channel: null,
                message: "YouTube channel disconnected",
            },
            { status: 200 },
        );
    } catch (error) {
        console.error(
            "YouTube disconnect error:",
            error instanceof Error ? error.message : "Unknown error",
        );
        return NextResponse.json({ message: "Failed to disconnect YouTube channel" }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    return handleDisconnect(request);
}

export async function DELETE(request: NextRequest) {
    return handleDisconnect(request);
}

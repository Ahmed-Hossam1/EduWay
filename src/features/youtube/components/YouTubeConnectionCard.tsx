"use client";

import { useState } from "react";
import { IconBrandYoutube } from "@tabler/icons-react";
import { AlertCircle, CheckCircle2, ExternalLink, RefreshCw, Unplug } from "lucide-react";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { YouTubeConnectionStatus } from "@/lib/youtube/types";
import { useDisconnectYouTube } from "../hooks/useDisconnectYouTube";
import { useYouTubeRedirectFeedback } from "../hooks/useYouTubeRedirectFeedback";
import { useYouTubeStatus } from "../hooks/useYouTubeStatus";

type YouTubeConnectionCardProps = {
    initialStatus: YouTubeConnectionStatus; // loaded by the page on the server
};

/**
 * The platform YouTube channel (admin integrations page): connected or not, Connect / Replace / Disconnect.
 * Teachers' videos are uploaded (Unlisted) to THIS channel; teachers never connect their own account.
 */
export function YouTubeConnectionCard({ initialStatus }: YouTubeConnectionCardProps) {
    const [confirmDisconnectOpen, setConfirmDisconnectOpen] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);

    const { status, refresh, isRefreshing } = useYouTubeStatus(initialStatus);
    const { mutate: disconnect, isPending: isDisconnecting } = useDisconnectYouTube();
    const feedback = useYouTubeRedirectFeedback(); // the message after coming back from Google
    const errorMessage = feedback.error;
    const successMessage = feedback.success;

    // a full page load: /api/youtube/connect sends the browser to Google's consent screen
    const connect = () => {
        setIsConnecting(true);
        // an API route that redirects to Google (not a Next.js page) → a real browser navigation is needed
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/api/youtube/connect");
    };

    return (
        <>
            <Card className="rounded-2xl">
                <CardHeader className="border-b">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-600 dark:text-red-400">
                                <IconBrandYoutube className="size-6" />
                            </div>
                            <div className="space-y-1">
                                <CardTitle className="text-base font-bold">YouTube Channel</CardTitle>
                                <CardDescription>
                                    {status.connected
                                        ? "Platform-owned YouTube channel used for course video hosting."
                                        : "Connect your platform YouTube channel"}
                                </CardDescription>
                            </div>
                        </div>

                        <Badge variant={status.connected ? "success" : "secondary"}>
                            {status.connected ? "Connected" : "Not connected"}
                        </Badge>
                    </div>
                </CardHeader>

                <CardContent className="space-y-4">
                    {errorMessage && (
                        <div
                            role="alert"
                            className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
                        >
                            <AlertCircle className="mt-0.5 size-4 shrink-0" />
                            <p>{errorMessage}</p>
                        </div>
                    )}

                    {successMessage && (
                        <div
                            role="status"
                            className="flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-300"
                        >
                            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                            <p>{successMessage}</p>
                        </div>
                    )}

                    {status.connected ? (
                        <div className="flex flex-col gap-3 rounded-xl border border-border bg-muted/40 p-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0 space-y-1">
                                <p className="text-xs font-medium text-muted-foreground">Connected channel</p>
                                <p className="truncate text-sm font-semibold text-foreground">{status.channel.title}</p>
                                <p className="truncate font-mono text-xs text-muted-foreground">
                                    Channel ID: {status.channel.id}
                                </p>
                            </div>

                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                isLoading={isRefreshing}
                                disabled={isDisconnecting || isConnecting}
                                onClick={() => void refresh()}
                                className="self-start sm:self-center"
                            >
                                {!isRefreshing && <RefreshCw className="size-3.5" />}
                                Refresh
                            </Button>
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground leading-relaxed">
                            Only platform administrators can connect the official EduWay YouTube channel. Course videos
                            uploaded by teachers will be published as Unlisted to this channel.
                        </p>
                    )}
                </CardContent>

                <CardFooter className="flex flex-wrap items-center justify-between gap-3">
                    {status.connected ? (
                        <>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                isLoading={isConnecting}
                                disabled={isDisconnecting || isRefreshing}
                                onClick={connect}
                            >
                                <ExternalLink className="size-3.5" />
                                Replace channel
                            </Button>

                            <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                isLoading={isDisconnecting}
                                disabled={isConnecting || isRefreshing}
                                onClick={() => setConfirmDisconnectOpen(true)}
                            >
                                {!isDisconnecting && <Unplug className="size-3.5" />}
                                Disconnect
                            </Button>
                        </>
                    ) : (
                        <Button
                            type="button"
                            size="sm"
                            isLoading={isConnecting}
                            disabled={isRefreshing}
                            onClick={connect}
                        >
                            {!isConnecting && <IconBrandYoutube className="size-4" />}
                            Connect YouTube Channel
                        </Button>
                    )}
                </CardFooter>
            </Card>

            <ConfirmDialog
                open={confirmDisconnectOpen}
                onOpenChange={setConfirmDisconnectOpen}
                title="Disconnect YouTube channel?"
                description={`"${status.channel?.title ?? "This channel"}" will be disconnected from EduWay. Teachers will not be able to upload new course videos to YouTube until an administrator reconnects a channel.`}
                confirmLabel="Disconnect"
                destructive
                isPending={isDisconnecting}
                onConfirm={() => disconnect(undefined, { onSuccess: () => setConfirmDisconnectOpen(false) })}
            />
        </>
    );
}

"use client";

import { ReactNode, useEffect } from "react";
import { toast } from "sonner";

// one fixed id → the "offline" toast can be found again and closed when the internet is back
const OFFLINE_TOAST_ID = "network-offline";

/**
 * Watches the internet connection of the whole app:
 *   offline → a toast that STAYS on screen ("You're offline")
 *   online  → that toast closes + a short "back online" toast
 * The browser tells us with the "offline" / "online" events (an external system → useEffect).
 */
export const NetworkStatusProvider = ({ children }: { children: ReactNode }) => {
    useEffect(() => {
        const showOffline = () => {
            toast.error("You're offline. Check your internet connection.", {
                id: OFFLINE_TOAST_ID,
                duration: Infinity, // stays until the internet is back
            });
        };

        const showOnline = () => {
            toast.dismiss(OFFLINE_TOAST_ID);
            toast.success("Your internet connection is back.");
        };

        // the page opened while already offline
        if (!navigator.onLine) showOffline();

        window.addEventListener("offline", showOffline);
        window.addEventListener("online", showOnline);
        return () => {
            window.removeEventListener("offline", showOffline);
            window.removeEventListener("online", showOnline);
        };
    }, []);

    return children;
};

"use client";

import { useEffect, useState, type ReactNode } from "react";
import { breakingWindow } from "@/lib/news";

// Also expire labels on a tab that stays open across the cutoff.
export function BreakingWindow({ date, children }: { date: Date | string | null; children: ReactNode }) {
    const expiry = date ? new Date(date).getTime() + breakingWindow : 0;
    const [hidden, setHidden] = useState(false);
    useEffect(() => {
        const refresh = () => setHidden(Date.now() >= expiry);
        const timer = window.setTimeout(refresh, Math.max(0, expiry - Date.now()));
        document.addEventListener("visibilitychange", refresh);
        return () => {
            clearTimeout(timer);
            document.removeEventListener("visibilitychange", refresh);
        };
    }, [expiry]);
    return hidden ? null : children;
}

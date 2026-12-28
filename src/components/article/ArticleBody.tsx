"use client";

import { useEffect, useRef } from "react";
import { extractYouTubeId } from "@/lib/youtube";

// Keep the sanitized article on the server. Only enhance its video links.
export function ArticleBody({ children }: { children: React.ReactNode }) {
    const body = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const root = body.current;
        if (!root) return;
        const controller = new AbortController();
        for (const link of root.querySelectorAll<HTMLAnchorElement>('a[data-video="youtube"]')) {
            const id = extractYouTubeId(link.href);
            if (!id) continue;
            if (!link.querySelector("img")) {
                const poster = new Image();
                poster.alt = "";
                poster.loading = "lazy";
                poster.decoding = "async";
                poster.onerror = () => poster.remove();
                poster.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
                link.prepend(poster);
            }
            link.addEventListener("click", e => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                const player = document.createElement("iframe");
                player.title = "YouTube video";
                player.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
                player.allowFullscreen = true;
                player.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
                link.replaceWith(player);
                player.focus({ preventScroll: true });
            }, { signal: controller.signal });
        }
        return () => controller.abort();
    }, [children]);
    return <div ref={body} className="article-body prose">{children}</div>;
}

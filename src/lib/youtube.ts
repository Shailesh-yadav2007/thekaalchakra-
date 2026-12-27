export function extractYouTubeId(input: string): string | null {
    try {
        const url = new URL(input.trim());
        if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.port) return null;
        const host = url.hostname.replace(/^www\./, "");
        const path = url.pathname.replace(/\/$/, "");
        let id: string | null = null;
        if (host === "youtu.be") id = path.slice(1);
        else if (["youtube.com", "m.youtube.com", "music.youtube.com", "youtube-nocookie.com"].includes(host)) {
            id = path === "/watch" ? url.searchParams.get("v")
                : path.match(/^\/(?:embed|shorts|live|v)\/([\w-]+)$/)?.[1] ?? null;
        }
        return id && /^[\w-]{11}$/.test(id) ? id : null;
    } catch {
        return null;
    }
}

export function videoSources(html: string) {
    const matches = html.match(/https?:\/\/[^\s"'<>]+/gi) ?? [];
    return matches.flatMap(url => {
        const id = extractYouTubeId(url.replaceAll("&amp;", "&"));
        return id ? [{ id, url }] : [];
    });
}

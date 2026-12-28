import type { VideoItem } from "@/components/video/VideoGrid";

const channelId = "UCVsBRS2BHgqfW80DCD5-gNw";
// Confirmed channel upload. Avoid fabricated dates or views during feed outages.
export const offlineReport: VideoItem = {
    id: "FYF_WVuZ1bE",
    youtubeUrl: "https://www.youtube.com/watch?v=FYF_WVuZ1bE",
    titleHi: "शिक्षक भर्ती आंदोलन के धरने में 3 साल की बच्ची ने मनाया जन्मदिन",
    titleEn: "A child's third birthday at the teacher recruitment protest in Bhopal",
    duration: "12:17",
    tag: "ground",
};

export function readChannelFeed(xml: string): VideoItem[] {
    const items: VideoItem[] = [];
    for (const entry of xml.split("<entry>").slice(1)) {
        const id = entry.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/)?.[1];
        const title = entry.match(/<title>([^<]+)<\/title>/)?.[1]
            ?.replaceAll("&quot;", '"').replaceAll("&lt;", "<").replaceAll("&gt;", ">")
            .replaceAll("&#39;", "'").replaceAll("&apos;", "'").replaceAll("&amp;", "&");
        const publishedAt = entry.match(/<published>([^<]+)<\/published>/)?.[1];
        if (!id || !title || !entry.includes("<yt:channelId>" + channelId + "</yt:channelId>")) continue;
        const short = entry.includes("/shorts/" + id) || /#shorts?\b/i.test(title);
        items.push({
            id, titleHi: title, titleEn: title,
            publishedAt: publishedAt && Number.isFinite(Date.parse(publishedAt)) ? publishedAt : undefined,
            youtubeUrl: "https://www.youtube.com/watch?v=" + id,
            tag: short ? "shorts" : id === offlineReport.id ? "ground" : undefined,
        });
    }
    return items;
}

export async function channelFeed() {
    try {
        const response = await fetch("https://www.youtube.com/feeds/videos.xml?channel_id=" + channelId, {
            next: { revalidate: 900 }, signal: AbortSignal.timeout(4500),
        });
        if (response.ok) {
            const items = readChannelFeed(await response.text());
            if (items.length) return { items, offline: false };
        }
    } catch {
        // The page stays usable if the external service is unavailable.
    }
    return { items: [offlineReport], offline: true };
}

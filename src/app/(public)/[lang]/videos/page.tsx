import { channelFeed } from "@/lib/channel";
import { videoSources } from "@/lib/youtube";
import { Youtube } from "lucide-react";
import { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { siteConfig } from "@/config/site";
import { VideoGrid, type VideoItem } from "@/components/video/VideoGrid";
import type { SupportedLanguage } from "@/lib/utils";

interface PageProps {
    params: Promise<{ lang: string }>;
    searchParams: Promise<{ tab?: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { lang } = await params;
    const isHindi = lang === "hindi";

    return {
        title: isHindi ? `वीडियो | ${siteConfig.nameHi}` : `Videos | ${siteConfig.name}`,
        description: isHindi
            ? `${siteConfig.nameHi} की ताज़ा वीडियो खबरें, ग्राउंड रिपोर्ट और चर्चाएँ`
            : `Latest video news, ground reports, and discussions on ${siteConfig.name}`,
    };
}

export default async function VideosPage({ params, searchParams }: PageProps) {
    const { lang } = await params;
    const { tab } = await searchParams;
    const isHindi = lang === "hindi";

    const [feed, articles] = await Promise.all([
        channelFeed(),
        prisma.article.findMany({
            where: {
                status: "PUBLISHED", publishedAt: { lte: new Date() },
                OR: ["youtube.com/", "youtu.be/", "youtube-nocookie.com/"].flatMap(contains => [
                    { bodyHi: { contains } }, { bodyEn: { contains } },
                ]),
            },
            select: { titleHi: true, titleEn: true, publishedAt: true, bodyHi: true, bodyEn: true },
            orderBy: { publishedAt: "desc" }, take: 30,
        }).catch(() => {
            console.error("Article videos unavailable");
            return [];
        }),
    ]);
    const videos = new Map<string, VideoItem>(feed.items.map(item => [item.id, item]));
    for (const article of articles) {
        for (const { id, url } of videoSources([article.bodyHi, article.bodyEn].join(" "))) {
            if (videos.has(id)) continue;
            videos.set(id, {
                id, youtubeUrl: url,
                titleHi: article.titleHi || article.titleEn || "वीडियो",
                titleEn: article.titleEn || article.titleHi || "Video",
                publishedAt: article.publishedAt ?? undefined,
                tag: url.includes("/shorts/") ? "shorts" : undefined,
            });
        }
    }

    return (
        <div className="video-page container py-8 max-w-7xl mx-auto px-4">
            {/* Header Title */}
            <div className="video-heading mb-6 border-b border-[var(--color-border)] pb-4">
                <h1 className="text-2xl md:text-3xl font-bold font-serif text-[var(--color-text)] flex items-center gap-3">
                    <Youtube size={30} color="#e41920" />
                    {isHindi ? "वीडियो" : "Videos"}
                </h1>
                <a href={siteConfig.social.youtube} className="channel-link" target="_blank" rel="noopener noreferrer">
                    {isHindi ? "चैनल देखें" : "Visit channel"}
                </a>
                <p className="text-sm text-[var(--color-text-secondary)] mt-1">
                    {isHindi
                        ? "हमारे YouTube चैनल के ताज़ा वीडियो"
                        : "Latest videos from The Kaalchakra"}
                </p>
            </div>

            {/* Interactive Video Feed Grid */}
            {feed.offline && <p role="status" className="mb-4 text-sm">
                {isHindi ? "चैनल की ताज़ा सूची अभी नहीं मिल रही है। उपलब्ध वीडियो नीचे देखें।"
                    : "The channel feed is temporarily unavailable. Available videos are shown below."}
            </p>}
            <VideoGrid shorts={tab === "shorts"} videos={Array.from(videos.values())} lang={lang as SupportedLanguage} />
        </div>
    );
}

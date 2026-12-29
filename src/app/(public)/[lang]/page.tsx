import { offlineReport } from "@/lib/channel";
import { VideoGrid } from "@/components/video/VideoGrid";
import { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { BreakingTicker } from "@/components/home/BreakingTicker";
import { FeaturedSection, getFeatured } from "@/components/home/FeaturedSection";
import { LatestNews } from "@/components/home/LatestNews";
import { CategorySection } from "@/components/home/CategorySection";
import { Sidebar } from "@/components/home/Sidebar";
import type { SupportedLanguage } from "@/lib/utils";

interface HomePageProps {
    params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
    const { lang } = await params;
    const isHindi = lang === "hindi";

    return {
        title: isHindi ? siteConfig.nameHi : siteConfig.name,
        description: isHindi ? siteConfig.descriptionHi : siteConfig.description,
        alternates: {
            canonical: `${siteConfig.url}/${lang}`,
            languages: {
                "en-IN": `${siteConfig.url}/english`,
                "hi-IN": `${siteConfig.url}/hindi`,
            },
        },
    };
}

export default async function HomePage({ params }: HomePageProps) {
    const { lang } = await params;

    const featured = await getFeatured(lang as SupportedLanguage).catch((error) => {
        console.error("Homepage articles unavailable", error?.code || error?.name);
        return null;
    });
    if (!featured) {
        const hindi = lang === "hindi";
        return (
            <div className="container offline-news">
                <div role="status" className="flex flex-wrap items-center justify-between gap-x-3 text-sm text-[var(--color-text-secondary)]">
                    <span>{hindi ? "ताज़ा खबरें फ़िलहाल उपलब्ध नहीं हैं।" : "Latest news is temporarily unavailable."}</span>
                    <a href={`/${lang}`} className="font-semibold underline py-3">{hindi ? "फिर कोशिश करें" : "Try again"}</a>
                </div>
                <section aria-label={hindi ? "वीडियो रिपोर्ट" : "Video report"}>
                    <h1 className="section-title">{hindi ? "वीडियो रिपोर्ट" : "Video report"}</h1>
                    <VideoGrid compact lang={lang as SupportedLanguage} videos={[offlineReport]} shorts={false} />
                </section>
            </div>
        );
    }
    return (
        <>
            {/* Breaking News Ticker */}
            <BreakingTicker lang={lang as SupportedLanguage} />

            {/* Featured Stories */}
            <FeaturedSection featuredArticles={featured} lang={lang as SupportedLanguage} />

            {/* Main Content Grid */}
            <div className="container">
                <div className="content-grid">
                    {/* Main Column */}
                    <div className="main-column">
                        <LatestNews articles={featured.slice(1)} lang={lang as SupportedLanguage} />

                        {/* Category Sections */}
                        <CategorySection lang={lang as SupportedLanguage} />
                    </div>

                    {/* Sidebar */}
                    <aside className="sidebar-column">
                        <Sidebar lang={lang as SupportedLanguage} />
                    </aside>
                </div>
            </div>
        </>
    );
}

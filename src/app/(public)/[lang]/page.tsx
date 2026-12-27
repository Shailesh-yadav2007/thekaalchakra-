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
            <section className="container py-12 text-center" role="status">
                <h1 className="text-2xl font-bold">{hindi ? "अभी खबरें लोड नहीं हो सकीं" : "News is temporarily unavailable"}</h1>
                <div className="mt-6 flex flex-wrap justify-center gap-6 underline">
                    <a href={`/${lang}`}>{hindi ? "फिर कोशिश करें" : "Try again"}</a>
                    <a href={`/${lang}/videos`}>{hindi ? "वीडियो देखें" : "Watch videos"}</a>
                </div>
            </section>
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
                        <LatestNews lang={lang as SupportedLanguage} />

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

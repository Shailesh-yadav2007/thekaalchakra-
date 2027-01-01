import { cardFields, publishedNews } from "@/lib/news";
import { prisma } from "@/lib/prisma";
import { LeftHeadlines } from "@/components/home/LeftHeadlines";
import { FeaturedCarousel } from "@/components/home/FeaturedCarousel";
import { TrendingNews } from "@/components/home/TrendingNews";
import type { SupportedLanguage } from "@/lib/utils";

interface FeaturedSectionProps {
    lang: SupportedLanguage;
}

export function getFeatured(lang: SupportedLanguage) {
    // Live data query: Fetch featured articles for center carousel
    return prisma.article.findMany({
        where: publishedNews(lang),
        select: cardFields,
        orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
        take: 10, // One extra to tell whether the archive continues.
    });

}

export function FeaturedSection({ lang, featuredArticles }: FeaturedSectionProps & {
    featuredArticles: Awaited<ReturnType<typeof getFeatured>>;
}) {
    return (
        <section className="hero-grid-section">
            <div className="hero-grid-container">
                <div className="hero-three-column-grid">
                    {/* Left Column: Top Headlines */}
                    <aside className="hero-left-col">
                        <LeftHeadlines lang={lang} articles={featuredArticles.slice(1, 4)} />
                    </aside>

                    {/* Center Column: Featured Carousel */}
                    <div className="hero-center-col">
                        <FeaturedCarousel articles={featuredArticles.slice(0, 5)} lang={lang} />
                    </div>

                    {/* Right Column: Trending News */}
                    <aside className="hero-right-col">
                        <TrendingNews lang={lang} />
                    </aside>
                </div>
            </div>
        </section>
    );
}


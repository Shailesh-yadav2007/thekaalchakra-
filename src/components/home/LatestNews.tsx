import Link from "next/link";
import type { NewsCard } from "@/lib/news";
import { ArticleCard } from "@/components/article/ArticleCard";
import type { SupportedLanguage } from "@/lib/utils";

interface LatestNewsProps {
    lang: SupportedLanguage;
    articles: NewsCard[];
}

export function LatestNews({ lang, articles }: LatestNewsProps) {
    const isHindi = lang === "hindi";

    if (articles.length === 0) return null;

    return (
        <section id="latest-news" className="latest-section scroll-mt-24">
            <div className="section-header">
                <h2 className="section-title">
                    {isHindi ? "मुख्य खबरें" : "Latest News"}
                </h2>
                <Link prefetch={false} href={`/${lang}/search`} className="section-see-all">
                    {isHindi ? "सभी देखें →" : "See All →"}
                </Link>
            </div>
            <div className="article-grid">
                {articles.map((article: typeof articles[number]) => (
                    <ArticleCard key={article.id} article={article} lang={lang} />
                ))}
            </div>
        </section>
    );
}

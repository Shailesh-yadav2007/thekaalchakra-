import type { NewsCard } from "@/lib/news";
import Link from "next/link";
import { Clock, ChevronRight } from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";
import type { SupportedLanguage } from "@/lib/utils";

interface LeftHeadlinesProps {
    lang: SupportedLanguage;
    articles: NewsCard[];
}

export function LeftHeadlines({ lang, articles }: LeftHeadlinesProps) {
    const isHindi = lang === "hindi";

    if (articles.length === 0) return null;

    return (
        <div className="left-headlines-col">
            {/* Header */}
            <div className="column-header">
                <div className="column-title-group">
                    <span className="accent-bar" />
                    <h2 className="column-title">{isHindi ? "मुख्य ख़बरें" : "Top Headlines"}</h2>
                </div>
                <Link prefetch={false} href="#latest-news" className="column-see-more">
                    <span>{isHindi ? "और देखें" : "See All"}</span>
                    <ChevronRight size={14} />
                </Link>
            </div>

            {/* List of cards */}
            <div className="headlines-list">
                {articles.map((article) => {
                    const title = (isHindi ? article.titleHi : article.titleEn) || "";
                    const excerpt = (isHindi ? article.excerptHi : article.excerptEn) || "";
                    const slug = (isHindi ? article.slugHi : article.slugEn) || "";
                    const catSlug = (isHindi ? article.category.slugHi : article.category.slugEn) || "news";
                    const formattedTime = formatRelativeTime(article.publishedAt, lang);

                    return (
                        <div key={article.id} className="headline-card">
                            <div className="card-badge-row">
                                <span className="badge-cat-sm">{isHindi ? article.category.nameHi : article.category.nameEn}</span>
                                {formattedTime && <span className="card-rel-time">{formattedTime}</span>}
                            </div>

                            <h3 className="card-headline">
                                <Link prefetch={false} href={`/${lang}/${catSlug}/${slug}`}>{title}</Link>
                            </h3>

                            {excerpt && <p className="card-excerpt">{excerpt}</p>}

                            <div className="card-footer">
                                <Link prefetch={false} href={`/${lang}/${catSlug}/${slug}`} className="card-read-more">
                                    <span>{isHindi ? "और पढ़ें" : "Read More"}</span>
                                    <ChevronRight size={14} />
                                </Link>
                                {formattedTime && (
                                    <div className="card-time-tag">
                                        <Clock size={12} />
                                        <span>{formattedTime}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

import { Metadata } from "next";
import { categoryBySlug, categoryStories, parsePage, pageSize } from "@/lib/sections";
import { NewsUnavailable } from "@/components/article/NewsUnavailable";
import { SetAlternatePath } from "@/components/layout/SetAlternatePath";
import { notFound } from "next/navigation";
import { siteConfig } from "@/config/site";
import { ArticleCard } from "@/components/article/ArticleCard";
import type { SupportedLanguage } from "@/lib/utils";

interface CategoryPageProps {
    params: Promise<{ lang: string; category: string }>;
    searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
    const { lang, category } = await params;
    const isHindi = lang === "hindi";

    const { category: cat, unavailable } = await categoryBySlug(category);
    if (unavailable) return { title: cat ? (isHindi ? cat.nameHi : cat.nameEn) : "Kaalchakra", robots: { index: false } };

    if (!cat) return { title: "Category Not Found" };

    const title = isHindi ? cat.nameHi : cat.nameEn;

    return {
        title: `${title} News`,
        description: `Latest ${title} news and articles on ${siteConfig.name}`,
        alternates: {
            canonical: `${siteConfig.url}/${lang}/${isHindi ? cat.slugHi : cat.slugEn}`,
            languages: {
                "en-IN": `${siteConfig.url}/english/${cat.slugEn}`,
                "hi-IN": `${siteConfig.url}/hindi/${cat.slugHi}`,
            },
        },
    };
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
    const { lang, category } = await params;
    const { page: pageParam } = await searchParams;
    const isHindi = lang === "hindi";
    const page = parsePage(pageParam);
    const { category: cat, unavailable } = await categoryBySlug(category);
    const categoryName = isHindi ? cat?.nameHi : cat?.nameEn;
    if (unavailable) return <NewsUnavailable lang={lang} title={categoryName} />;
    if (!cat) notFound();

    const result = cat.id ? await categoryStories(cat.id, lang as SupportedLanguage, page)
        : { articles: [], total: 0 };
    if (!result) return <NewsUnavailable lang={lang} title={categoryName} />;
    const { articles, total } = result;
    const totalPages = Math.ceil(total / pageSize);
    if (page > Math.max(totalPages, 1)) notFound();

    return (
        <div className="container py-8">
            <SetAlternatePath path={isHindi ? `/english/${cat.slugEn}` : `/hindi/${cat.slugHi}`} />
            <header className="mb-8">
                <h1 className="section-title">{categoryName}</h1>
                <p className="text-gray-600 dark:text-gray-400">
                    {isHindi
                        ? `${categoryName} से जुड़ी ताज़ा खबरें और लेख`
                        : `Latest news and articles in ${categoryName}`}
                </p>
            </header>

            {articles.length === 0 ? (
                <div className="text-center py-16 text-gray-500">
                    {isHindi ? "अभी कोई लेख उपलब्ध नहीं है" : "No articles found in this category."}
                </div>
            ) : (
                <>
                    <div className="article-grid">
                        {articles.map((article: typeof articles[number]) => (
                            <ArticleCard
                                key={article.id}
                                article={article}
                                lang={lang as SupportedLanguage}
                            />
                        ))}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <nav className="pagination" aria-label="Pagination">
                            {page > 1 && (
                                <a
                                    href={`/${lang}/${category}?page=${page - 1}`}
                                    className="pagination-btn"
                                >
                                    {isHindi ? "← पिछला" : "← Previous"}
                                </a>
                            )}
                            <span className="pagination-info">
                                {isHindi
                                    ? `पृष्ठ ${page} / ${totalPages}`
                                    : `Page ${page} of ${totalPages}`}
                            </span>
                            {page < totalPages && (
                                <a
                                    href={`/${lang}/${category}?page=${page + 1}`}
                                    className="pagination-btn"
                                >
                                    {isHindi ? "अगला →" : "Next →"}
                                </a>
                            )}
                        </nav>
                    )}
                </>
            )}
        </div>
    );
}

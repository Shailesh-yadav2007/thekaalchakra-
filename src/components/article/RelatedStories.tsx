import { cardFields, publishedNews } from "@/lib/news";
import { prisma } from "@/lib/prisma";
import { ArticleCard } from "./ArticleCard";
import type { SupportedLanguage } from "@/lib/utils";

interface RelatedStoriesProps {
    articleId: string;
    categoryId: string;
    lang: SupportedLanguage;
}

export async function RelatedStories({
    articleId,
    categoryId,
    lang,
}: RelatedStoriesProps) {
    const isHindi = lang === "hindi";

    const relatedArticles = await prisma.article.findMany({
        where: {
            categoryId,
            ...publishedNews(lang),
            id: { not: articleId },
        },
        select: cardFields,
        orderBy: { publishedAt: "desc" },
        take: 4,
    }).catch(() => []);

    if (relatedArticles.length === 0) return null;

    return (
        <section className="related-stories">
            <h2 className="section-title">
                {isHindi ? "संबंधित खबरें" : "Related Stories"}
            </h2>
            <div className="article-grid">
                {relatedArticles.map((article: typeof relatedArticles[number]) => (
                    <ArticleCard key={article.id} article={article} lang={lang} />
                ))}
            </div>
        </section>
    );
}

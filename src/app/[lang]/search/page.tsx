import { cardFields, publishedNews } from '@/lib/news';
import { NewsUnavailable } from '@/components/article/NewsUnavailable';
import { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { ArticleCard } from '@/components/article/ArticleCard';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { parsePage, pageSize } from '@/lib/sections';

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ q?: string }> }): Promise<Metadata> {
    const { q } = await searchParams;
    return {
        title: q ? `Search Results for "${q}" | TheKaalchakra` : 'Search | TheKaalchakra',
        description: `Search results for news articles related to ${q || 'current events'}.`,
    };
}

export default async function SearchPage(
    { params, searchParams }: {
        params: Promise<{ lang: string }>,
        searchParams: Promise<{ q?: string; page?: string }>
    }
) {
    const { lang } = await params;
    const { q, page: pageParam } = await searchParams;
    const page = parsePage(pageParam);

    if (lang !== 'english' && lang !== 'hindi') {
        notFound();
    }

    const isHindi = lang === 'hindi';
    const searchQuery = typeof q === "string" ? q.trim() : "";
    const pageHref = (n: number) => {
        const query = new URLSearchParams({ page: String(n) });
        if (searchQuery) query.set('q', searchQuery);
        return `/${lang}/search?${query}`;
    };

    // Search across both English and Hindi title, excerpt, and body fields
    const searchConditions = [
        { titleEn: { contains: searchQuery, mode: 'insensitive' as const } },
        { titleHi: { contains: searchQuery, mode: 'insensitive' as const } },
        { excerptEn: { contains: searchQuery, mode: 'insensitive' as const } },
        { excerptHi: { contains: searchQuery, mode: 'insensitive' as const } },
        { bodyEn: { contains: searchQuery, mode: 'insensitive' as const } },
        { bodyHi: { contains: searchQuery, mode: 'insensitive' as const } },
    ];

    // Keep a bilingual search but open only versions with a valid title and slug.
    // Fetch one extra row to avoid a second full-text scan just to count results.
    const rows = await prisma.article.findMany({
        where: searchQuery ? {
            AND: [
                { OR: [publishedNews('hindi'), publishedNews('english')] },
                { OR: searchConditions },
            ],
        } : publishedNews(lang),
        select: cardFields,
        orderBy: [{ publishedAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * pageSize, take: pageSize + 1,
    }).catch(() => null);
    if (!rows) return <NewsUnavailable lang={lang} />;
    if (page > 1 && rows.length === 0) notFound();
    const articles = rows.slice(0, pageSize);
    const hasNext = rows.length > pageSize;

    return (
        <div className="container search-results mx-auto px-4 py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold font-serif text-[var(--color-primary)] mb-2">
                    {searchQuery ? (isHindi ? 'खोज परिणाम' : 'Search Results') : (isHindi ? 'ताज़ा खबरें' : 'Latest stories')}
                </h1>
                {searchQuery && <p className="text-[var(--color-text-secondary)]">
                    {isHindi ? 'खोज' : 'Search'} · <strong>{searchQuery}</strong>
                </p>}
            </div>

            {articles.length > 0 ? (
                <>
                    <div className="article-grid">
                        {articles.map((article) => {
                            const hasHindi = article.titleHi && article.slugHi;
                            const hasEnglish = article.titleEn && article.slugEn;
                            const version = isHindi ? (hasHindi ? 'hindi' : 'english') : (hasEnglish ? 'english' : 'hindi');
                            return <ArticleCard key={article.id} article={article} lang={version} />;
                        })}
                    </div>
                    {(page > 1 || hasNext) && (
                        <nav className="pagination" aria-label={isHindi ? "खबरों के पृष्ठ" : "Pages"}>
                            {page > 1 && <Link prefetch={false} className="pagination-btn" href={pageHref(page - 1)}>
                                {isHindi ? '← पिछला' : '← Previous'}
                            </Link>}
                            <span aria-current="page">{isHindi ? 'पृष्ठ' : 'Page'} {page}</span>
                            {hasNext && <Link prefetch={false} className="pagination-btn" href={pageHref(page + 1)}>
                                {isHindi ? 'अगला →' : 'Next →'}
                            </Link>}
                        </nav>
                    )}
                </>
            ) : (
                <div className="flex flex-col items-center justify-center py-16 bg-[var(--color-bg-secondary)] rounded-xl border border-[var(--color-border-light)] text-center px-4">
                    <div className="w-16 h-16 mb-4 text-[var(--color-text-muted)]">
                        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                        </svg>
                    </div>
                    <h3 className="text-xl font-medium text-[var(--color-text)] mb-2">
                        {isHindi ? 'कोई परिणाम नहीं मिला' : 'No results found'}
                    </h3>
                    <p className="text-[var(--color-text-secondary)]">
                        {isHindi
                            ? 'कृपया अलग-अलग कीवर्ड के साथ दोबारा खोजें या होमपेज पर वापस जाएं।'
                            : 'Please try searching again with different keywords or head back to the homepage.'}
                    </p>
                </div>
            )}
        </div>
    );
}

"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { ArticleCard } from "@/components/article/ArticleCard";
import type { NewsCard } from "@/lib/news";
import type { SupportedLanguage } from "@/lib/utils";

type FeedCard = Omit<NewsCard, "publishedAt"> & { publishedAt: Date | string | null };
type Props = {
    lang: SupportedLanguage;
    initialArticles?: NewsCard[];
    initialCursor: string | null;
    initialHasMore: boolean;
    excludedIds?: string[];
    categoryId?: string;
    query?: string;
    // Actual crawlable pages remain available without JavaScript.
    fallbackPath: string;
    initialNextPage?: number;
    bilingualSearch?: boolean;
};

export function InfiniteNews({ lang, initialArticles = [], initialCursor, initialHasMore, excludedIds = [], categoryId, query, fallbackPath, initialNextPage, bilingualSearch = false }: Props) {
    const hindi = lang === "hindi";
    const [articles, setArticles] = useState<FeedCard[]>(initialArticles);
    const [cursor, setCursor] = useState(initialCursor);
    const [hasMore, setHasMore] = useState(initialHasMore);
    const [nextPage, setNextPage] = useState(initialNextPage);
    const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
    const pending = useRef<AbortController | null>(null);
    const sentinel = useRef<HTMLAnchorElement>(null);
    const seen = useRef(new Set([...excludedIds, ...initialArticles.map(a => a.id)]));

    const loadMore = useCallback(async () => {
        if (pending.current || !hasMore) return;
        const controller = new AbortController();
        pending.current = controller;
        setStatus("loading");
        try {
            const params = new URLSearchParams({ lang });
            if (cursor) params.set("cursor", cursor);
            if (categoryId) params.set("categoryId", categoryId);
            if (query) params.set("q", query);
            const response = await fetch(`/api/news-feed?${params}`, { signal: controller.signal });
            if (!response.ok) throw new Error("Feed unavailable");
            const result: { articles: FeedCard[]; nextCursor: string | null } = await response.json();
            if (!Array.isArray(result.articles) || (result.nextCursor !== null && (typeof result.nextCursor !== "string" || result.nextCursor === cursor))) {
                throw new Error("Invalid feed response");
            }
            if (controller.signal.aborted) return;
            const newCards = result.articles.filter(article => {
                if (seen.current.has(article.id)) return false;
                seen.current.add(article.id);
                return true;
            });
            setArticles(previous => [...previous, ...newCards]);
            setCursor(result.nextCursor);
            setHasMore(result.nextCursor !== null);
            setNextPage(previous => previous === undefined ? undefined : previous + 1);
            setStatus("idle");
        } catch {
            if (!controller.signal.aborted) setStatus("error");
        } finally {
            if (pending.current === controller) pending.current = null;
        }
    }, [lang, cursor, categoryId, query, hasMore]);

    useEffect(() => () => {
        pending.current?.abort();
        pending.current = null;
    }, []);

    useEffect(() => {
        if (!hasMore || status !== "idle" || !sentinel.current || typeof IntersectionObserver === "undefined") return;
        const observer = new IntersectionObserver(entries => {
            if (entries.some(entry => entry.isIntersecting)) {
                observer.disconnect();
                void loadMore();
            }
        }, { rootMargin: "0px 0px 240px 0px" });
        observer.observe(sentinel.current);
        return () => observer.disconnect();
    }, [hasMore, loadMore, status]);

    const href = nextPage === undefined ? fallbackPath : `${fallbackPath}${fallbackPath.includes("?") ? "&" : "?"}page=${nextPage}`;
    function handleClick(event: MouseEvent<HTMLAnchorElement>) {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        void loadMore();
    }

    return (
        <>
            <div className="article-grid">
                {articles.map(article => {
                    const version = bilingualSearch
                        ? (lang === "hindi" ? (article.titleHi && article.slugHi ? "hindi" : "english") : (article.titleEn && article.slugEn ? "english" : "hindi"))
                        : lang;
                    return <ArticleCard key={article.id} article={{ ...article, publishedAt: article.publishedAt ? new Date(article.publishedAt) : null }} lang={version} />;
                })}
            </div>
            {hasMore ? (
                <div className="flex flex-col items-center gap-2 py-6 text-center" aria-busy={status === "loading"}>
                    <span role="status" className="text-sm text-[var(--color-text-secondary)]">
                        {status === "loading" ? (hindi ? "और खबरें लोड हो रही हैं…" : "Loading more stories…") : status === "error" ? (hindi ? "खबरें लोड नहीं हो सकीं।" : "Could not load more stories.") : ""}
                    </span>
                    <a ref={sentinel} className="pagination-btn" href={href} onClick={handleClick} aria-disabled={status === "loading"}>
                        {status === "error" ? (hindi ? "फिर कोशिश करें" : "Retry") : (hindi ? "और खबरें देखें" : "Load more stories")}
                    </a>
                    {status === "error" && <a href={href} className="text-sm underline">{hindi ? "पृष्ठ पर जाएँ" : "Open the next page"}</a>}
                </div>
            ) : articles.length > 0 ? (
                <p role="status" className="text-center text-sm text-[var(--color-text-secondary)] py-6">{hindi ? "आपने सभी उपलब्ध खबरें देख ली हैं।" : "You're all caught up."}</p>
            ) : null}
        </>
    );
}

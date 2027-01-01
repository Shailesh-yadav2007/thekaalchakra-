import type { Prisma } from "@prisma/client";
import { publishedNews } from "@/lib/news";
import type { SupportedLanguage } from "@/lib/utils";

export const newsFeedPageSize = 12;
export const newsFeedOrder = [{ publishedAt: "desc" }, { id: "desc" }] as const;
export const validFeedId = (id: string) => /^[A-Za-z0-9_-]{1,128}$/.test(id);

// A timestamp plus ID gives a stable boundary even if several stories were published at once.
export function newsCursor(article: { id: string; publishedAt: Date | string | null } | undefined): string | null {
    if (!article?.publishedAt) return null;
    return JSON.stringify([new Date(article.publishedAt).toISOString(), article.id]);
}

export function parseNewsCursor(value: string): { date: Date; id: string } | null {
    try {
        if (value.length > 200) return null;
        const parsed: unknown = JSON.parse(value);
        if (!Array.isArray(parsed) || parsed.length !== 2) return null;
        const [timestamp, id] = parsed;
        if (typeof timestamp !== "string" || typeof id !== "string" || !validFeedId(id)) return null;
        const date = new Date(timestamp);
        if (!Number.isFinite(date.getTime()) || date.toISOString() !== timestamp) return null;
        return { date, id };
    } catch {
        return null;
    }
}

// Match the existing bilingual search behaviour, but never expose non-public articles.
export function newsFeedWhere(lang: SupportedLanguage, categoryId?: string, query = ""): Prisma.ArticleWhereInput {
    const search = query.trim();
    const where: Prisma.ArticleWhereInput = search ? {
        AND: [
            { OR: [publishedNews("hindi"), publishedNews("english")] },
            { OR: [
                { titleEn: { contains: search, mode: "insensitive" } },
                { titleHi: { contains: search, mode: "insensitive" } },
                { excerptEn: { contains: search, mode: "insensitive" } },
                { excerptHi: { contains: search, mode: "insensitive" } },
                { bodyEn: { contains: search, mode: "insensitive" } },
                { bodyHi: { contains: search, mode: "insensitive" } },
            ] },
        ],
    } : publishedNews(lang);
    return categoryId ? { AND: [where, { categoryId }] } : where;
}

export function beforeNewsCursor(cursor: { date: Date; id: string }): Prisma.ArticleWhereInput {
    return { OR: [
        { publishedAt: { lt: cursor.date } },
        { publishedAt: cursor.date, id: { lt: cursor.id } },
    ] };
}

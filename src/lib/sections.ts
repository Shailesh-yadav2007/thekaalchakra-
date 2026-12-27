import { cache } from "react";
import { sectionForSlug } from "@/config/categories";
import { prisma } from "@/lib/prisma";
import { publishedNews } from "@/lib/news";
import type { SupportedLanguage } from "@/lib/utils";

export const pageSize = 12;

export function parsePage(input?: string) {
    const value = Number(input);
    return Number.isSafeInteger(value) && value > 0 && value <= 1000000 ? value : 1;
}

export async function resolveCategory(slug: string) {
    const section = sectionForSlug(slug);
    const variants = section?.variants ?? [slug];
    try {
        const rows = await prisma.category.findMany({
            where: { OR: [{ slugEn: { in: variants } }, { slugHi: { in: variants } }] },
            select: { id: true, nameEn: true, nameHi: true, slugEn: true, slugHi: true },
        });
        for (const key of [slug, ...variants]) {
            const row = rows.find(c => c.slugEn === key) ?? rows.find(c => c.slugHi === key);
            if (row) return { category: row, unavailable: false };
        }
        return { category: section && { ...section, id: null }, unavailable: false };
    } catch (error) {
        console.error("Category lookup failed", error instanceof Error ? error.name : "database");
        return { category: section && { ...section, id: null }, unavailable: true };
    }
}

// Page and metadata share one request-scoped read. Do not cache outages across requests.
export const categoryBySlug = cache(resolveCategory);

export async function categoryStories(id: string, lang: SupportedLanguage, page: number) {
    const where = { ...publishedNews(lang), categoryId: id };
    try {
        const [articles, total] = await Promise.all([
            prisma.article.findMany({
                where,
                select: {
                    id: true, titleHi: true, titleEn: true, slugHi: true, slugEn: true,
                    excerptHi: true, excerptEn: true, featuredImage: true, publishedAt: true,
                    author: { select: { id: true, name: true, avatarUrl: true } },
                    category: { select: { nameHi: true, nameEn: true, slugHi: true, slugEn: true } },
                },
                orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
                skip: (page - 1) * pageSize, take: pageSize,
            }),
            prisma.article.count({ where }),
        ]);
        return { articles, total };
    } catch (error) {
        console.error("Category articles unavailable", error instanceof Error ? error.name : "database");
        return null;
    }
}

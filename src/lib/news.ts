import type { Prisma } from "@prisma/client";
import type { SupportedLanguage } from "./utils";

export const breakingWindow = 24 * 60 * 60 * 1000;

export function publishedNews(lang: SupportedLanguage, breaking = false, now = new Date()): Prisma.ArticleWhereInput {
    return {
        status: "PUBLISHED",
        ...(lang === "hindi"
            ? { titleHi: { not: "" }, slugHi: { not: "" } }
            : { titleEn: { not: "" }, slugEn: { not: "" } }),
        ...(breaking ? { isBreaking: true } : {}),
        publishedAt: {
            lte: now,
            ...(breaking ? { gt: new Date(now.getTime() - breakingWindow) } : {}),
        },
    };
}

// List cards must never serialize full rich text bodies to the browser.
export const cardFields = {
    id: true, titleHi: true, titleEn: true, slugHi: true, slugEn: true,
    excerptHi: true, excerptEn: true, featuredImage: true, publishedAt: true,
    author: { select: { id: true, name: true, avatarUrl: true } },
    category: { select: { nameHi: true, nameEn: true, slugHi: true, slugEn: true } },
} as const satisfies Prisma.ArticleSelect;

export type NewsCard = Prisma.ArticleGetPayload<{ select: typeof cardFields }>;

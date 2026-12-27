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

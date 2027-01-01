import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cardFields } from "@/lib/news";
import { beforeNewsCursor, newsCursor, newsFeedOrder, newsFeedPageSize, newsFeedWhere, parseNewsCursor, validFeedId } from "@/lib/news-feed";
import { isValidLanguage } from "@/lib/utils";

// Public, card-only endpoint. No full article bodies, draft articles or count query.
export async function GET(request: NextRequest) {
    const params = request.nextUrl.searchParams;
    const lang = params.get("lang") ?? "";
    const categoryId = params.get("categoryId") || undefined;
    const query = params.get("q") ?? "";
    const cursorValue = params.get("cursor");
    const cursor = cursorValue === null ? null : parseNewsCursor(cursorValue);
    if (!isValidLanguage(lang) || (categoryId && !validFeedId(categoryId)) || query.length > 2000 || (cursorValue !== null && !cursor)) {
        return NextResponse.json({ error: "Invalid feed parameters" }, { status: 400 });
    }

    try {
        const filter = newsFeedWhere(lang, categoryId, query);
        const rows = await prisma.article.findMany({
            where: cursor ? { AND: [filter, beforeNewsCursor(cursor)] } : filter,
            select: cardFields,
            orderBy: [...newsFeedOrder],
            take: newsFeedPageSize + 1,
        });
        const articles = rows.slice(0, newsFeedPageSize);
        const nextCursor = rows.length > newsFeedPageSize ? newsCursor(articles[articles.length - 1]) : null;
        return NextResponse.json({ articles, nextCursor }, {
            headers: { "Cache-Control": "public, max-age=0, s-maxage=30, stale-while-revalidate=30" },
        });
    } catch (error) {
        console.error("News feed unavailable", error instanceof Error ? error.name : "database");
        return NextResponse.json({ error: "News temporarily unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
    }
}

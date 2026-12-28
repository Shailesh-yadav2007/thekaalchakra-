import { cleanArticle } from "@/lib/article-html";
import { ArticleBody } from "./ArticleBody";

export function ArticleContent({ content, hindi }: { content: string; hindi: boolean }) {
    const html = cleanArticle(content, hindi);
    if (!html.includes('data-video="youtube"')) {
        return <div className="article-body prose" dangerouslySetInnerHTML={{ __html: html }} />;
    }
    return <ArticleBody><div dangerouslySetInnerHTML={{ __html: html }} /></ArticleBody>;
}

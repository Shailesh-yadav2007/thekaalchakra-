import { NewsImage } from "@/components/article/NewsImage";
import { formatRelativeTime } from "@/lib/utils";
import { cardFields, publishedNews } from "@/lib/news";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Play, ChevronRight } from "lucide-react";
import type { SupportedLanguage } from "@/lib/utils";

export async function getCategoryPreviews(lang: SupportedLanguage) {

    const latest = (slugs: string[], take: number) => prisma.article.findMany({
        where: { ...publishedNews(lang), category: { slugEn: { in: slugs } } },
        select: cardFields,
        orderBy: { publishedAt: "desc" },
        take,
    });
    const [desh, rajya, [videoArticle], [editorialArticle]] = await Promise.all([
        latest(["india", "desh", "national"], 3),
        latest(["state", "rajya", "local"], 3),
        latest(["video", "videos", "multimedia"], 1),
        latest(["editorial", "opinion", "vichar"], 1),
    ]);

    return { desh, rajya, videoArticle, editorialArticle };
}

export function CategorySection({ lang, previews }: { lang: SupportedLanguage; previews: Awaited<ReturnType<typeof getCategoryPreviews>> }) {
    const isHindi = lang === "hindi";
    const { desh, rajya, videoArticle, editorialArticle } = previews;

    return (
        <section className="four-category-section">
            <div className="category-row-container">
                <div className="four-column-category-grid">
                    {/* Column 1: देश */}
                    <div className="category-column">
                        <div className="column-header">
                            <div className="column-title-group">
                                <span className="accent-bar" />
                                <h2 className="column-title">{isHindi ? "देश" : "India"}</h2>
                            </div>
                            {desh[0] && <Link prefetch={false} href={`/${lang}/${desh[0].category.slugEn}`} className="column-see-more">
                                <span>{isHindi ? "और देखें" : "See All"}</span>
                                <ChevronRight size={14} />
                            </Link>}
                        </div>

                        <div className="cat-stacked-list">
                            {!desh.length && <p className="text-sm py-3">{isHindi ? "अभी कोई खबर नहीं है।" : "No stories yet."}</p>}
                            {desh.map((article) => {
                                const title = (isHindi ? article.titleHi : article.titleEn) || "";
                                const slug = (isHindi ? article.slugHi : article.slugEn) || "";
                                const catSlug = (isHindi ? article.category?.slugHi : article.category?.slugEn) || "india";

                                return (
                                    <div key={article.id} className="cat-stacked-card">
                                        {article.featuredImage && (
                                            <Link prefetch={false} href={`/${lang}/${catSlug}/${slug}`} className="cat-card-thumb">
                                                <NewsImage sizes="100px" src={article.featuredImage} alt={title} className="cat-thumb-img" />
                                            </Link>
                                        )}
                                        <div className="cat-card-body">
                                            <h3 className="cat-card-title">
                                                <Link prefetch={false} href={`/${lang}/${catSlug}/${slug}`}>{title}</Link>
                                            </h3>
                                            <span className="cat-card-time">{formatRelativeTime(article.publishedAt, lang)}</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Column 2: राज्य */}
                    <div className="category-column">
                        <div className="column-header">
                            <div className="column-title-group">
                                <span className="accent-bar" />
                                <h2 className="column-title">{isHindi ? "राज्य" : "State"}</h2>
                            </div>
                            {rajya[0] && <Link prefetch={false} href={`/${lang}/${rajya[0].category.slugEn}`} className="column-see-more">
                                <span>{isHindi ? "और देखें" : "See All"}</span>
                                <ChevronRight size={14} />
                            </Link>}
                        </div>

                        <div className="cat-stacked-list">
                            {!rajya.length && <p className="text-sm py-3">{isHindi ? "अभी कोई खबर नहीं है।" : "No stories yet."}</p>}
                            {rajya.map((article) => {
                                const title = (isHindi ? article.titleHi : article.titleEn) || "";
                                const slug = (isHindi ? article.slugHi : article.slugEn) || "";
                                const catSlug = (isHindi ? article.category?.slugHi : article.category?.slugEn) || "state";

                                return (
                                    <div key={article.id} className="cat-stacked-card">
                                        {article.featuredImage && (
                                            <Link prefetch={false} href={`/${lang}/${catSlug}/${slug}`} className="cat-card-thumb">
                                                <NewsImage sizes="100px" src={article.featuredImage} alt={title} className="cat-thumb-img" />
                                            </Link>
                                        )}
                                        <div className="cat-card-body">
                                            <h3 className="cat-card-title">
                                                <Link prefetch={false} href={`/${lang}/${catSlug}/${slug}`}>{title}</Link>
                                            </h3>
                                            <span className="cat-card-time">{formatRelativeTime(article.publishedAt, lang)}</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Column 3: वीडियो */}
                    <div className="category-column">
                        <div className="column-header">
                            <div className="column-title-group">
                                <span className="accent-bar" />
                                <h2 className="column-title">{isHindi ? "वीडियो" : "Videos"}</h2>
                            </div>
                            <Link prefetch={false} href={`/${lang}/videos`} className="column-see-more">
                                <span>{isHindi ? "और देखें" : "See All"}</span>
                                <ChevronRight size={14} />
                            </Link>
                        </div>

                        {!videoArticle && <Link prefetch={false} href={`/${lang}/videos`} className="flex items-center gap-2 py-4">
                            <Play size={18} />{isHindi ? "चैनल की रिपोर्ट देखें" : "Watch channel reports"}
                        </Link>}
                        {videoArticle && (() => {
                            const title = (isHindi ? videoArticle.titleHi : videoArticle.titleEn) || "";
                            const slug = (isHindi ? videoArticle.slugHi : videoArticle.slugEn) || "";
                            const catSlug = (isHindi ? videoArticle.category?.slugHi : videoArticle.category?.slugEn) || "videos";

                            return (
                                <div className="video-single-card">
                                    <Link prefetch={false} href={`/${lang}/${catSlug}/${slug}`} className="video-thumb-container">
                                        {videoArticle.featuredImage ? (
                                            <NewsImage sizes="(max-width: 767px) 94vw, 320px" src={videoArticle.featuredImage} alt={title} className="video-thumb-img" />
                                        ) : (
                                            <div className="video-thumb-fallback" />
                                        )}
                                        <div className="video-play-overlay">
                                            <div className="play-button-circle">
                                                <Play size={20} className="fill-white text-white ml-0.5" />
                                            </div>
                                        </div>
                                    </Link>

                                    <h3 className="video-card-title">
                                        <Link prefetch={false} href={`/${lang}/${catSlug}/${slug}`}>{title}</Link>
                                    </h3>
                                    <span className="cat-card-time">{formatRelativeTime(videoArticle.publishedAt, lang)}</span>
                                </div>
                            );
                        })()}
                    </div>

                    {/* Column 4: संपादकीय */}
                    <div className="category-column">
                        <div className="column-header">
                            <div className="column-title-group">
                                <span className="accent-bar" />
                                <h2 className="column-title">{isHindi ? "संपादकीय" : "Editorial"}</h2>
                            </div>
                            {editorialArticle && <Link prefetch={false} href={`/${lang}/${editorialArticle.category.slugEn}`} className="column-see-more">
                                <span>{isHindi ? "और देखें" : "See All"}</span>
                                <ChevronRight size={14} />
                            </Link>}
                        </div>

                        {!editorialArticle && <p className="text-sm py-3">{isHindi ? "अभी कोई लेख नहीं है।" : "No editorials yet."}</p>}
                        {editorialArticle && (() => {
                            const title = (isHindi ? editorialArticle.titleHi : editorialArticle.titleEn) || "";
                            const slug = (isHindi ? editorialArticle.slugHi : editorialArticle.slugEn) || "";
                            const catSlug = (isHindi ? editorialArticle.category?.slugHi : editorialArticle.category?.slugEn) || "editorial";

                            return (
                                <div className="editorial-single-card">
                                    {editorialArticle.featuredImage && (
                                        <Link prefetch={false} href={`/${lang}/${catSlug}/${slug}`} className="editorial-thumb-container">
                                            <NewsImage sizes="(max-width: 767px) 94vw, 320px" src={editorialArticle.featuredImage} alt={title} className="editorial-thumb-img" />
                                        </Link>
                                    )}

                                    <h3 className="editorial-card-title">
                                        <Link prefetch={false} href={`/${lang}/${catSlug}/${slug}`}>{title}</Link>
                                    </h3>

                                    {/* Byline Row matching reference design */}
                                    <div className="editorial-byline-row">
                                        <div className="editorial-mark">K</div>
                                        <div className="editorial-byline-text">
                                            <span className="byline-role">{isHindi ? "लेखक" : "Author"}</span>
                                            <span className="byline-name">{editorialArticle.author.name}</span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })()}
                    </div>
                </div>
            </div>
        </section>
    );
}


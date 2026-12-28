"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { NewsImage } from "@/components/article/NewsImage";
import { formatDate, type SupportedLanguage } from "@/lib/utils";
import type { NewsCard } from "@/lib/news";

export function FeaturedCarousel({ articles, lang }: { articles: NewsCard[]; lang: SupportedLanguage }) {
    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const start = useRef<{ x: number; y: number } | null>(null);
    const swiped = useRef(false);
    const hi = lang === "hindi";
    const count = articles.length;

    // Touch readers control the slides. Do not keep downloading covers in the background.
    useEffect(() => {
        if (count < 2 || paused) return;
        const media = matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)");
        let timer: number | undefined;
        function refresh() {
            clearInterval(timer);
            if (media.matches && !document.hidden) {
                timer = window.setInterval(() => setIndex(i => (i + 1) % count), 7000);
            }
        }
        refresh();
        media.addEventListener("change", refresh);
        document.addEventListener("visibilitychange", refresh);
        return () => {
            clearInterval(timer);
            media.removeEventListener("change", refresh);
            document.removeEventListener("visibilitychange", refresh);
        };
    }, [count, paused]);

    if (!count) return null;
    const active = index % count;
    const item = articles[active];
    const title = (hi ? item.titleHi : item.titleEn) || "";
    const slug = hi ? item.slugHi : item.slugEn;
    const category = hi ? item.category.slugHi : item.category.slugEn;
    const excerpt = hi ? item.excerptHi : item.excerptEn;
    function choose(value: number) {
        setPaused(true);
        setIndex((value + count) % count);
    }
    return (
        <section className="featured-carousel-wrapper" aria-label={hi ? "सुर्खियाँ" : "Top stories"}
            onKeyDown={e => {
                if (e.key === "ArrowRight") choose(active + 1);
                if (e.key === "ArrowLeft") choose(active - 1);
            }}>
            <div className="carousel-slide-container">
                <Link prefetch={false} className="hero-story" href={`/${lang}/${category}/${slug}`}
                    onFocus={() => setPaused(true)}
                    onTouchStart={e => {
                        const touch = e.touches[0];
                        start.current = e.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
                        swiped.current = false;
                    }}
                    onTouchCancel={() => { start.current = null; }}
                    onTouchEnd={e => {
                        if (!start.current) return;
                        const dx = e.changedTouches[0].clientX - start.current.x;
                        const dy = e.changedTouches[0].clientY - start.current.y;
                        start.current = null;
                        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.5) {
                            swiped.current = true;
                            choose(active + (dx < 0 ? 1 : -1));
                        }
                    }}
                    onClick={e => { if (swiped.current && e.detail) e.preventDefault(); swiped.current = false; }}>
                    {item.featuredImage
                        ? <NewsImage src={item.featuredImage} className="carousel-hero-img" alt="" priority
                            sizes="(max-width: 1100px) 96vw, 560px" />
                        : <div className="carousel-hero-fallback" />}
                    <div className="carousel-scrim-overlay" />
                    <div className="carousel-content-overlay">
                        <span className="badge-live-hero">{hi ? item.category.nameHi : item.category.nameEn}</span>
                        <h2 className="carousel-title">{title}</h2>
                        {excerpt && <p className="carousel-excerpt">{excerpt}</p>}
                        <div className="carousel-byline-row">
                            <span className="byline-author">{item.author.name}</span>
                            {item.publishedAt && <><span aria-hidden="true">·</span>
                                <time>{formatDate(item.publishedAt, lang)}</time></>}
                        </div>
                    </div>
                </Link>
                {count > 1 && <div className="carousel-controls">
                    <span className="carousel-counter">{active + 1} / {count}</span>
                    <button onClick={() => choose(active - 1)} className="carousel-arrow-btn" aria-label="Previous Slide"><ChevronLeft size={16} /></button>
                    <button onClick={() => choose(active + 1)} className="carousel-arrow-btn" aria-label="Next Slide"><ChevronRight size={16} /></button>
                </div>}
            </div>
            {count > 1 && <div className="story-dots">
                {articles.map((article, i) => <button key={article.id} onClick={() => choose(i)}
                    aria-current={i === active ? "true" : undefined}
                    aria-label={hi ? `खबर ${i + 1}` : `Story ${i + 1}`} />)}
            </div>}
        </section>
    );
}

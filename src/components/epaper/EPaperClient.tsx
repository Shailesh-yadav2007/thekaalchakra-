"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Newspaper, Share2 } from "lucide-react";

const PaperCover = dynamic(() => import("./PaperCover"), { ssr: false });

function Cover({ url, hi }: { url: string; hi: boolean }) {
    const box = useRef<HTMLDivElement>(null);
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        const element = box.current;
        if (!element || !("IntersectionObserver" in window)) return;
        const desktop = matchMedia("(min-width: 768px)");
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting && desktop.matches) {
                observer.disconnect();
                setVisible(true);
            }
        });
        function watch() {
            observer.disconnect();
            if (desktop.matches && element) observer.observe(element);
            else setVisible(false);
        }
        watch();
        desktop.addEventListener("change", watch);
        return () => { observer.disconnect(); desktop.removeEventListener("change", watch); };
    }, []);
    return <div ref={box} className="h-full flex items-center justify-center gap-2">
        {visible ? <PaperCover url={url} /> :
            <><Newspaper size={24} />{hi ? "ई-पेपर खोलें" : "Open PDF"}</>}
    </div>;
}

interface EPaperProps {
    id: string;
    titleEn: string | null;
    titleHi: string | null;
    language: string;
    publishDate: Date;
    pdfUrl: string;
}

export function EPaperClient({ papers, isHindi }: { papers: EPaperProps[], isHindi: boolean }) {
    const handleShare = async (paper: EPaperProps) => {
        const title = (isHindi ? paper.titleHi : paper.titleEn) || paper.titleHi || paper.titleEn || "Kaalchakra";
        if (navigator.share) {
            try {
                await navigator.share({
                    title: `TheKaalchakra E-Paper: ${title}`,
                    text: `Read the ${title} E-Paper on TheKaalchakra`,
                    url: paper.pdfUrl,
                });
            } catch (error) {
                console.error("Error sharing", error);
            }
        } else {
            // Fallback: Copy to clipboard
            navigator.clipboard.writeText(paper.pdfUrl);
            alert(isHindi ? "लिंक कॉपी हो गया!" : "Link copied to clipboard!");
        }
    };

    if (papers.length === 0) {
        return (
            <div className="flex items-center justify-center p-12 text-[var(--color-text-secondary)]">
                {isHindi ? "कोई ई-अखबार उपलब्ध नहीं है।" : "No e-papers available."}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 p-6 mx-auto max-w-7xl">
            {papers.map((paper) => (
                <div key={paper.id} className="bg-[var(--color-bg)] rounded-lg shadow-sm border border-[var(--color-border-light)] overflow-hidden flex flex-col group transition-all hover:shadow-md">
                    {/* PDF Thumbnail */}
                    <a
                        href={paper.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative block w-full bg-[var(--color-bg-secondary)] border-b border-[var(--color-border-light)] h-20 md:h-auto md:aspect-[3/4] overflow-hidden group-hover:opacity-95 transition-opacity"
                    >
                        <Cover url={paper.pdfUrl} hi={isHindi} />
                    </a>

                    {/* Paper Title */}
                    <div className="px-4 pt-4 pb-1">
                        <h2 className={`text-lg font-bold leading-tight text-[var(--color-text)] line-clamp-2 ${isHindi ? 'font-hindi' : ''}`}>
                            {(isHindi ? paper.titleHi : paper.titleEn) || paper.titleHi || paper.titleEn || "Kaalchakra"}
                        </h2>
                    </div>

                    {/* Meta Footer */}
                    <div className="p-4 bg-[var(--color-bg)] flex items-center justify-between mt-auto">
                        <div className="text-sm font-medium text-[var(--color-text-secondary)]">
                            {new Date(paper.publishDate).toLocaleDateString(isHindi ? 'hi-IN' : 'en-US', {
                                day: '2-digit',
                                month: '2-digit',
                                year: 'numeric'
                            }).replace(/\//g, '-')}
                        </div>
                        <button
                            onClick={() => handleShare(paper)}
                            className="p-2 text-[var(--color-text-muted)] hover:text-[var(--color-primary)] hover:bg-[var(--color-bg-secondary)] rounded-full transition-colors"
                            aria-label="Share"
                            title={isHindi ? "शेयर करें" : "Share"}
                        >
                            <Share2 size={18} />
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}

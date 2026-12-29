"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useState } from "react";
import { BookOpen, Newspaper, Share2, Check } from "lucide-react";
import { editionDate, type Edition } from "@/lib/epaper-archive";

// Keep the PDF engine and the PDFs off the critical path, including on desktop.
const Reader = dynamic(() => import("./PaperReader"), {
    ssr: false,
    loading: () => <div className="fixed inset-0 z-[100] grid place-items-center bg-black/35" role="status">
        <span className="bg-slate-900 text-white rounded-lg px-6 py-3">PDF…</span>
    </div>,
});

export function EPaperClient({ papers, isHindi: hi, compact = false }: {
    papers: Edition[]; isHindi: boolean; compact?: boolean;
}) {
    const [selected, setSelected] = useState<Edition | null>(null);
    const [copied, setCopied] = useState("");
    async function share(paper: Edition, title: string) {
        const url = paper.pdfUrl;
        if (navigator.share) {
            try { await navigator.share({ title, url }); return; }
            catch (e) { if (e instanceof Error && e.name === "AbortError") return; }
        }
        try {
            await navigator.clipboard.writeText(url);
            setCopied(paper.id);
            setTimeout(() => setCopied(current => current === paper.id ? "" : current), 2500);
        } catch {
            window.prompt(hi ? "लिंक कॉपी करें" : "Copy link", url);
        }
    }
    return (
        <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                {papers.map((paper, index) => {
                    const date = editionDate(paper.day, hi);
                    const label = paper.issue
                        ? (hi ? "अंक " : "Hindi · Issue ") + String(paper.issue).padStart(2, "0")
                        : (hi ? paper.titleHi : paper.titleEn) || paper.titleHi || paper.titleEn;
                    const title = [hi ? "कालचक्र" : "Kaalchakra", label, date].join(" · ");
                    return (
                        <article key={paper.id} className={`relative flex flex-col bg-[var(--color-bg)] rounded-xl border border-[var(--color-border)] overflow-hidden shadow-sm ${compact && index >= 2 ? index === 2 ? "max-sm:hidden" : "max-lg:hidden" : ""}`}>
                            <a href={paper.pdfUrl} target="_blank" rel="noopener noreferrer"
                                aria-label={`${hi ? "पढ़ें" : "Read"} ${title}`}
                                onClick={event => {
                                    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
                                        !window.HTMLDialogElement || !window.Promise.withResolvers) return;
                                    event.preventDefault();
                                    setSelected(paper);
                                }}
                                className="flex flex-col flex-1 group focus-visible:outline-offset-[-3px]">
                                <div className="relative aspect-[4/5] bg-[var(--color-bg-tertiary)] border-b border-[var(--color-border)] overflow-hidden">
                                    {paper.cover
                                        ? <Image unoptimized src={paper.cover} alt="" fill loading={index < 2 ? "eager" : "lazy"}
                                            className="object-contain p-2 sm:p-3 motion-safe:transition-transform group-hover:scale-[1.03]" />
                                        : <Newspaper size={56} className="absolute inset-0 m-auto text-[var(--color-text-muted)]" />}
                                </div>
                                <div className="px-2.5 pt-3 sm:px-4">
                                    <h2 className="text-base sm:text-xl font-bold leading-snug">
                                        <time dateTime={paper.day}>{date}</time>
                                    </h2>
                                    <p className="mt-1 text-xs sm:text-sm text-[var(--color-text-secondary)] break-words">
                                        {label}{paper.pages && ` · ${paper.pages} ${hi ? "पृष्ठ" : "pages"}`}
                                    </p>
                                </div>
                                <span className="flex gap-1.5 items-center mt-auto mx-2.5 sm:mx-4 min-h-12 pr-9 font-bold text-sm text-[var(--color-primary)]">
                                    <BookOpen size={17} />{hi ? "पढ़ें" : "Read"}
                                </span>
                            </a>
                            <button type="button" onClick={() => share(paper, title)}
                                className="absolute bottom-0.5 right-1 sm:right-2 w-11 h-11 rounded-full grid place-items-center hover:bg-[var(--color-bg-tertiary)]"
                                aria-label={`${hi ? "शेयर करें" : "Share"} ${date}`}>
                                {copied === paper.id ? <Check size={18} /> : <Share2 size={17} />}
                            </button>
                            {copied === paper.id && <span className="sr-only" role="status">{hi ? "लिंक कॉपी हुआ" : "Link copied"}</span>}
                        </article>
                    );
                })}
            </div>
            {selected && <Reader key={selected.id} paper={selected} hi={hi} close={() => setSelected(null)} />}
        </>
    );
}

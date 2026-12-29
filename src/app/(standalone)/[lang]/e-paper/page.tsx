import { archive, withArchive } from "@/lib/epaper-archive";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { Suspense } from "react";
import { isValidLanguage } from "@/lib/utils";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { prisma } from "@/lib/prisma";
import { EPaperClient } from "@/components/epaper/EPaperClient";
import { LanguageToggle } from "@/components/layout/LanguageToggle";
import Link from "next/link";
import { KaalchakraLogo } from "@/components/layout/KaalchakraLogo";

export const metadata: Metadata = {
    title: `E-Paper | ${siteConfig.name}`,
    description: "Read the latest e-newspapers from TheKaalchakra",
};

// Stream the checked-in archive immediately, including during an editorial DB outage.
async function Editions({ isHindi }: { isHindi: boolean }) {
    const rows = await prisma.eNewspaper.findMany({
        where: { language: isHindi ? "HINDI" : "ENGLISH", publishDate: { lte: new Date() } },
        orderBy: { publishDate: "desc" },
        select: { id: true, titleHi: true, titleEn: true, language: true, publishDate: true, pdfUrl: true },
    }).catch(() => []);
    const papers = withArchive(rows.map(({ publishDate, ...paper }) => ({
        ...paper, day: publishDate.toISOString().slice(0, 10),
    })));
    return <EPaperClient papers={papers} isHindi={isHindi} />;
}

export default async function EPaperStandalonePage({ params }: { params: Promise<{ lang: string }> }) {
    const { lang } = await params;
    if (!isValidLanguage(lang)) notFound();
    const isHindi = lang === 'hindi';

    return (
        <div lang={isHindi ? "hi" : "en"} className="min-h-screen pb-24 md:pb-8 bg-[var(--color-bg-secondary)] text-[var(--color-text)] transition-colors">
            {/* Custom Standalone Navbar */}
            <header className="bg-[var(--color-bg)] border-b border-[var(--color-border)] shadow-sm sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <KaalchakraLogo lang={lang} size="sm" />
                    <div className="flex items-center gap-4 sm:gap-6">
                        <LanguageToggle lang={lang} />
                        <Link prefetch={false} href={`/${lang}`} className="text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] transition-colors hidden sm:block">
                            {isHindi ? "मुख्य वेबसाइट पर जाएं" : "Go to Main Website"} &rarr;
                        </Link>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 py-5 sm:py-8">
                <h1 className="border-l-4 border-[var(--color-primary)] pl-3 text-2xl font-extrabold mb-5">
                    {isHindi ? "ई-पेपर संग्रह" : "E-paper archive"}
                </h1>
                <Suspense fallback={<EPaperClient papers={archive} isHindi={isHindi} />}>
                    <Editions isHindi={isHindi} />
                </Suspense>
            </main>
            <Suspense><MobileBottomNav lang={lang} /></Suspense>
        </div>
    );
}

import Link from "next/link";

// Distinguish a failed database read from a genuinely empty section.
export function NewsUnavailable({ lang, title }: { lang: string; title?: string }) {
    const hi = lang === "hindi";
    return (
        <section className="container news-unavailable" role="status">
            {title && <h1 className="section-title mb-6">{title}</h1>}
            <div className="rounded-xl border border-[var(--color-border)] p-6 text-center">
                <p className="text-lg font-semibold">
                    {hi ? "ताज़ा खबरें फ़िलहाल उपलब्ध नहीं हैं।" : "News is temporarily unavailable."}
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-4">
                    <a href="" className="retry-news inline-flex items-center rounded-lg px-5 py-3">
                        {hi ? "फिर कोशिश करें" : "Try again"}
                    </a>
                    <Link prefetch={false} href={`/${lang}/e-paper`} className="inline-flex items-center px-3 py-3">
                        {hi ? "ई-पेपर पढ़ें" : "Read e-papers"}
                    </Link>
                    <Link prefetch={false} href={`/${lang}/videos`} className="inline-flex items-center px-3 py-3">
                        {hi ? "वीडियो देखें" : "Watch videos"}
                    </Link>
                </div>
            </div>
        </section>
    );
}

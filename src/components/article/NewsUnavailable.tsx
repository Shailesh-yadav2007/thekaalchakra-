import Link from "next/link";

// Distinguish a failed database read from a genuinely empty section.
export function NewsUnavailable({ lang, title }: { lang: string; title?: string }) {
    const hi = lang === "hindi";
    return (
        <section className="container py-12" role="status">
            {title && <h1 className="section-title mb-6">{title}</h1>}
            <div className="rounded-xl border border-[var(--color-border)] p-6 text-center">
                <p className="text-lg font-semibold">
                    {hi ? "अभी खबरें लोड नहीं हो सकीं।" : "News is temporarily unavailable."}
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-4">
                    <a href="" className="inline-flex items-center rounded-lg px-5 py-3 bg-[var(--color-primary)] text-white">
                        {hi ? "फिर कोशिश करें" : "Try again"}
                    </a>
                    <Link href={`/${lang}/videos`} className="inline-flex items-center px-3 py-3 underline">
                        {hi ? "वीडियो देखें" : "Watch videos"}
                    </Link>
                </div>
            </div>
        </section>
    );
}

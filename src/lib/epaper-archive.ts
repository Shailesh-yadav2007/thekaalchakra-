// The dates, issue numbers and page counts are from the printed PDFs, not upload times.
// Only verified public editions belong here. Unpublished uploads are never enumerated.
export interface Edition {
    id: string;
    day: string;
    pdfUrl: string;
    cover?: string;
    pages?: number;
    issue?: number;
    titleHi?: string;
    titleEn?: string;
    language: string;
}

const source = "https://wtbkbggkvxdmnswoxcrn.supabase.co/storage/v1/object/public/e-newspapers/";
const prints = [
    ["2026-08-17", 10, 4, "1786913311883-108v1h.pdf"],
    ["2026-08-01", 9, 4, "1785563244841-kom06.pdf"],
    ["2026-07-16", 8, 4, "1784177577735-glrvlc.pdf"],
    ["2026-07-01", 7, 3, "1782872594292-bmb7oe.pdf"],
    ["2026-05-16", 6, 4, "1778875882323-eaku9.pdf"],
    ["2026-05-15", 6, 4, "1778826474315-b0n74.pdf"],
    ["2026-05-01", 5, 4, "1777600769062-4tv3ah.pdf"],
    ["2026-04-16", 4, 4, "1776313931068-8cuf3.pdf"],
    ["2026-04-01", 3, 4, "1775075604692-ncffao.pdf"],
    ["2026-02-16", 2, 4, "1773044789324-wy8yam.pdf"],
    ["2026-02-02", 1, 4, "1773044692682-v95hoe.pdf"],
] as const;

export const archive: Edition[] = prints.map(([day, issue, pages, file]) => ({
    id: "print-" + day, day, issue, pages, language: "HINDI",
    pdfUrl: source + file, cover: "/paper-covers/" + day + ".webp",
}));

// Identical uploads (matched by content) may have a different URL in the CMS.
const archived = new Set([
    ...archive.map(p => p.pdfUrl),
    source + "1786913241930-hjgpw7.pdf",
    source + "1786913117907-fltqwi.pdf",
    source + "1785562995412-fi20tc.pdf",
    source + "1784177471921-ky13ir.pdf",
    source + "1782872418795-zrozz.pdf",
    source + "1782872274373-ie2rj.pdf",
    source + "1782872122234-qr6lqd.pdf",
    source + "1778875794974-u4v13x.pdf",
    source + "1778875697478-d7xph4.pdf",
    source + "1778875505280-6c8261n.pdf",
    source + "1778875335828-qa54fd.pdf",
    source + "1777600708887-p4f3t6.pdf",
    source + "1776313799972-12bm2.pdf",
    source + "1776313638658-1ev0b.pdf",
    source + "1775075518157-m78xkd.pdf",
    source + "1772966416353-uuvuq.pdf",
    source + "1772963788810-e2648.pdf",
]);

export function withArchive(rows: Edition[]) {
    const seen = new Set(archived);
    const combined = [...archive];
    for (const row of rows) {
        let url: URL;
        try { url = new URL(row.pdfUrl); } catch { continue; }
        if (url.protocol !== "https:") continue;
        const key = url.origin + url.pathname;
        if (seen.has(key)) continue;
        seen.add(key);
        combined.push(row);
    }
    return combined.sort((a, b) => b.day.localeCompare(a.day));
}

export function editionDate(day: string, hindi: boolean) {
    return new Date(day + "T00:00:00Z").toLocaleDateString(hindi ? "hi-IN" : "en-GB", {
        day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
    });
}

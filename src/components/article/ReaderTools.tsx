"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bookmark, MessageSquare, Share2, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";

const key = "kaalchakra:reading-list";
type Saved = { title: string; path: string };
function load(): Saved[] {
    try {
        const list = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(list) ? list.filter(item => typeof item?.title === "string" &&
            typeof item.path === "string" && /^\/(hindi|english)\/[^/]+\/[^/]+$/.test(item.path)) : [];
    } catch { return []; }
}

export function SavedList({ hi }: { hi: boolean }) {
    const [items, setItems] = useState<Saved[]>([]);
    const [error, setError] = useState(false);
    useEffect(() => {
        function refresh() { setItems(load()); }
        refresh();
        window.addEventListener("storage", refresh);
        return () => window.removeEventListener("storage", refresh);
    }, []);
    return <section className="reading-list">
        <h2><Bookmark size={19} />{hi ? "सहेजी गई खबरें" : "Saved stories"}</h2>
        {!items.length && <p>{hi ? "लेख में बुकमार्क दबाएँ। उसका लिंक इसी ब्राउज़र में सहेजा जाएगा।" :
            "Tap the bookmark on a story to save its link in this browser."}</p>}
        {items.map(item => <div key={item.path}>
            <Link prefetch={false} href={item.path}>{item.title}</Link>
            <button aria-label={hi ? "हटाएँ" : "Remove bookmark"} onClick={() => {
                const next = load().filter(i => i.path !== item.path);
                try { localStorage.setItem(key, JSON.stringify(next)); setItems(next); }
                catch { setError(true); }
            }}><X size={17} /></button>
        </div>)}
        {error && <p role="alert">{hi ? "लिंक नहीं हट सका।" : "Could not remove the link."}</p>}
    </section>;
}

export function ReaderTools({ title, hi, category, count }: {
    title: string; hi: boolean; category: string; count: number;
}) {
    const path = usePathname();
    const [saved, setSaved] = useState(false);
    const [notice, setNotice] = useState("");
    const [scale, setScale] = useState(0);
    useEffect(() => { setSaved(load().some(i => i.path === path)); }, [path]);
    useEffect(() => {
        if (!notice) return;
        const timer = setTimeout(() => setNotice(""), 2200);
        return () => clearTimeout(timer);
    }, [notice]);
    function save() {
        const next = load().filter(i => i.path !== path);
        if (!saved) next.unshift({ path, title });
        try {
            localStorage.setItem(key, JSON.stringify(next));
            setSaved(!saved);
            setNotice(saved ? (hi ? "हटा दिया" : "Removed") : (hi ? "प्रोफ़ाइल में सहेजा" : "Saved in Profile"));
        } catch { setNotice(hi ? "लिंक सहेजा नहीं जा सका" : "Storage unavailable"); }
    }
    async function share() {
        const url = new URL(path, siteConfig.url).href;
        try {
            if (navigator.share) return await navigator.share({ title, url });
            await navigator.clipboard.writeText(url);
            setNotice(hi ? "लिंक कॉपी हुआ" : "Link copied");
        } catch (e) {
            if (!(e instanceof Error && e.name === "AbortError")) setNotice(hi ? "लिंक शेयर नहीं हुआ" : "Sharing unavailable");
        }
    }
    return <div className="reader-tools" data-size={scale}>
        <div className="reader-top">
            <Link href={category} prefetch={false} aria-label={hi ? "विभाग में जाएँ" : "Back to section"}><ArrowLeft size={21} /></Link>
            <button onClick={save} aria-pressed={saved} aria-label={hi ? "बुकमार्क" : "Bookmark"}>
                <Bookmark size={20} fill={saved ? "currentColor" : "none"} />
            </button>
            <button onClick={share} aria-label={hi ? "शेयर करें" : "Share"}><Share2 size={20} /></button>
        </div>
        <div className="reader-bottom">
            <button onClick={() => setScale((scale + 1) % 3)} aria-label={hi ? "अक्षर का आकार" : "Text size"}>Aa{scale ? "+".repeat(scale) : ""}</button>
            <a href="#comments" aria-label={hi ? "टिप्पणियाँ" : "Comments"}><MessageSquare size={19} /> {count}</a>
            <button onClick={share} aria-label={hi ? "शेयर करें" : "Share"}><Share2 size={19} /></button>
            <Link href={category} prefetch={false} className="reader-more">{hi ? "और पढ़ें" : "Read more"}</Link>
        </div>
        {notice && <span role="status">{notice}</span>}
    </div>;
}

import Link from "next/link";
import { Facebook, Instagram, Youtube, ChevronRight, User, Info, Phone, Shield, FileText } from "lucide-react";
import { siteConfig } from "@/config/site";
import { KaalchakraLogo } from "@/components/layout/KaalchakraLogo";
import { SavedList } from "@/components/article/ReaderTools";
import type { SupportedLanguage } from "@/lib/utils";

export const metadata = { title: "Kaalchakra | Profile", robots: { index: false } };

export default async function Profile({ params }: { params: Promise<{ lang: SupportedLanguage }> }) {
    const { lang } = await params;
    const hi = lang === "hindi";
    const links = [
        { href: "/admin/login", Icon: User, label: hi ? "एडमिन लॉग इन" : "Admin login" },
        { href: `/${lang}/about`, Icon: Info, label: hi ? "हमारे बारे में" : "About us" },
        { href: `/${lang}/contact`, Icon: Phone, label: hi ? "संपर्क करें" : "Contact" },
        { href: `/${lang}/privacy-policy`, Icon: Shield, label: hi ? "गोपनीयता नीति" : "Privacy policy" },
        { href: `/${lang}/terms`, Icon: FileText, label: hi ? "नियम व शर्तें" : "Terms" },
    ];
    return <div className="reader-profile">
        <h1 className="sr-only">{hi ? "प्रोफ़ाइल" : "Profile"}</h1>
        <KaalchakraLogo lang={lang} />
        <p>{hi ? siteConfig.descriptionHi : siteConfig.description}</p>
        <div className="drawer-socials">
            <a href={siteConfig.social.youtube} aria-label="YouTube" target="_blank" rel="noopener noreferrer"><Youtube /></a>
            <a href={siteConfig.social.instagram} aria-label="Instagram" target="_blank" rel="noopener noreferrer"><Instagram /></a>
            <a href={siteConfig.social.facebook} aria-label="Facebook" target="_blank" rel="noopener noreferrer"><Facebook /></a>
        </div>
        <SavedList hi={hi} />
        <nav>{links.map(({ href, Icon, label }) => <Link prefetch={false} key={href} href={href}>
            <Icon size={18} />{label}<ChevronRight size={16} />
        </Link>)}</nav>
    </div>;
}

"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Home, Video, Zap, Newspaper, User } from "lucide-react";
import type { SupportedLanguage } from "@/lib/utils";

interface MobileBottomNavProps {
    lang: SupportedLanguage;
}

export function MobileBottomNav({ lang }: MobileBottomNavProps) {
    const shorts = useSearchParams().get("tab") === "shorts";
    const pathname = usePathname();
    const isHindi = lang === "hindi";

    const navItems = [
        {
            label: isHindi ? "होम" : "Home",
            href: `/${lang}`,
            icon: Home,
            exact: true,
        },
        {
            label: isHindi ? "वीडियो" : "Videos",
            href: `/${lang}/videos`,
            icon: Video,
            exact: false,
        },
        {
            label: isHindi ? "शॉर्ट्स" : "Shorts",
            href: `/${lang}/videos?tab=shorts`,
            icon: Zap,
            exact: false,
        },
        {
            label: isHindi ? "ई-अखबार" : "E-Paper",
            href: `/${lang}/e-paper`,
            icon: Newspaper,
            exact: false,
        },
        {
            label: isHindi ? "प्रोफ़ाइल" : "Profile",
            href: `/${lang}/profile`,
            icon: User,
            exact: false,
        },
    ];

    return (
        <nav
            className="mobile-tabs fixed bottom-0 left-0 right-0 z-50 bg-[var(--color-bg)] border-t border-[var(--color-border)]  md:hidden flex items-center justify-around pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] px-2 "
            aria-label="Mobile Navigation"
        >
            {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = item.exact
                    ? pathname === item.href
                    : pathname === item.href.split("?")[0] && (item.icon === Zap ? shorts : item.icon !== Video || !shorts);

                return (
                    <Link prefetch={false}
                        key={item.label}
                        aria-current={isActive ? "page" : undefined}
                        href={item.href}
                        className={`flex flex-col items-center justify-center flex-1 min-h-11 py-1 px-1 transition-colors ${
                            isActive
                                ? "tab-selected font-bold"
                                : "text-[var(--color-text-muted)] hover:text-[var(--color-text)] font-medium"
                        }`}
                    >
                        <Icon size={20} className={isActive ? "stroke-[2.5]" : "stroke-[1.8]"} />
                        <span className="text-xs mt-0.5 tracking-tight leading-4">{item.label}</span>
                    </Link>
                );
            })}
        </nav>
    );
}

"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { sectionForSlug } from "@/config/categories";
import { mainNavItems } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { LanguageToggle } from "@/components/layout/LanguageToggle";
import { KaalchakraLogo } from "@/components/layout/KaalchakraLogo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { useAlternatePath } from "@/components/layout/AlternatePathContext";
import {
    Search, Home, Menu, X, FileText, User, Facebook, Instagram, Youtube,
    Info, Phone, Shield, FileCheck, Globe2, Landmark, MapPin, Flag, Briefcase, Trophy, Clapperboard, Cpu, GraduationCap, HeartPulse, Newspaper, Star
} from "lucide-react";
import type { SupportedLanguage } from "@/lib/utils";

const icons = { "/india": Flag, "/state": MapPin, "/politics": Landmark, "/world": Globe2,
    "/business": Briefcase, "/sports": Trophy, "/entertainment": Clapperboard, "/technology": Cpu,
    "/education": GraduationCap, "/health": HeartPulse, "/opinion": Newspaper, "/videos": Youtube, "/special": Star };

interface NavbarProps {
    lang: SupportedLanguage;
}

export function Navbar({ lang }: NavbarProps) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const { alternatePath } = useAlternatePath();
    const isHindi = lang === "hindi";

    const pathname = usePathname();
    const section = pathname.split("/")[2] || "";
    const sectionInfo = sectionForSlug(section);
    const active = (href: string) => {
        const item = href.slice(1);
        if (section === item || sectionInfo?.variants.includes(item) || (item === "e-paper" && section === "e-newspaper")) return "page" as const;
        return undefined;
    };
    const drawer = useRef<HTMLDialogElement>(null);
    const rail = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const track = rail.current;
        const selected = track?.querySelector<HTMLElement>('[aria-current="page"]');
        if (track && selected) track.scrollLeft = Math.max(0, selected.offsetLeft - track.clientWidth / 2 + selected.offsetWidth / 2);
    }, [pathname]);
    useEffect(() => {
        if (!isMenuOpen) return;
        const dialog = drawer.current;
        dialog?.showModal();
        return () => dialog?.close();
    }, [isMenuOpen]);
    function openMenu() {
        setIsSearchOpen(false);
        setIsMenuOpen(true);
    }

    // Dates
    const now = new Date();
    const gregorianHindi = now.toLocaleDateString("hi-IN", {
        timeZone: "Asia/Kolkata",
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });

    const gregorianEnglish = now.toLocaleDateString("en-US", {
        timeZone: "Asia/Kolkata",
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
    });


    return (
        <header className="header-wrapper">
            {/* 1. Top Utility Bar (Black) */}
            <div className="utility-bar">
                <div className="utility-bar-inner">
                    {/* Left */}
                    <div className="utility-left">
                        <time className="utility-date">{gregorianHindi}</time>
                        <span className="opacity-40">|</span>
                        <Link prefetch={false} href={`/${lang}/e-paper`} className="epaper-live-link">
                            <span>{isHindi ? "आज का ई-अखबार" : "Today's E-Paper"}</span>
                            <span className="live-dot" />
                        </Link>
                    </div>

                    {/* Center Tagline */}
                    <div className="utility-center hidden md:block">
                        <span>{isHindi ? "हमारा उद्देश्य: सच्ची खबर, निष्पक्ष विचार" : "Our Mission: True News, Unbiased Views"}</span>
                    </div>

                    {/* Right: Language & Socials */}
                    <div className="utility-right">
                        <LanguageToggle lang={lang} alternatePath={alternatePath} />
                        <div className="social-icons-row hidden sm:flex">
                            <a href={siteConfig.social.youtube} target="_blank" rel="noopener noreferrer" className="social-icon-link" aria-label="YouTube">
                                <Youtube size={14} />
                            </a>
                            <a href={siteConfig.social.instagram} target="_blank" rel="noopener noreferrer" className="social-icon-link" aria-label="Instagram">
                                <Instagram size={14} />
                            </a>
                            <a href={siteConfig.social.facebook} target="_blank" rel="noopener noreferrer" className="social-icon-link" aria-label="Facebook">
                                <Facebook size={14} />
                            </a>

                        </div>
                    </div>
                </div>
            </div>

            {/* 2. Middle Header / Masthead Area */}
            <div className="header-main">
                <div className="header-main-inner">
                    {/* Left Block: Mobile Drawer Trigger + Search + Dates */}
                    <div className="header-left-block">
                        <button
                            onClick={openMenu} aria-expanded={isMenuOpen}
                            className="p-1.5 text-[var(--color-text)] hover:text-[var(--color-primary)] transition-colors md:hidden"
                            aria-label="Toggle Menu"
                        >
                            {isMenuOpen ? <X size={22} /> : <Menu size={23} />}
                        </button>

                        <button
                            onClick={() => setIsSearchOpen(!isSearchOpen)}
                            className="search-trigger-btn"
                            aria-label="Search" aria-expanded={isSearchOpen}
                        >
                            <Search size={20} />
                            <span className="hidden sm:inline">{isHindi ? "खोजें" : "Search"}</span>
                        </button>

                        <div className="header-date-block hidden md:flex">
                            <span className="gregorian-date">{gregorianEnglish}</span>

                        </div>
                    </div>

                    {/* Center Block: Animated Kaalchakra Logo */}
                    <div className="header-center-block">
                        <KaalchakraLogo lang={lang} size="lg" showTagline={true} />
                    </div>

                    {/* Right Block: Buttons & market link */}
                    <div className="header-right-block">
                        <div className="header-buttons-row">
                            <Link prefetch={false} href={`/${lang}/e-paper`} className="btn-epaper-red" aria-label={isHindi ? "ई-पेपर" : "E-Paper"}>
                                <FileText size={16} />
                                <span>{isHindi ? "ई-पेपर" : "E-Paper"}</span>
                            </Link>

                            <Link prefetch={false} href="/admin/login" className="btn-login-outline hidden sm:flex">
                                <User size={16} />
                                <span>{isHindi ? "लॉग इन" : "Log In"}</span>
                            </Link>
                        </div>

                        <a href="https://www.nseindia.com/" target="_blank" rel="noopener noreferrer"
                            className="hidden lg:inline text-xs underline">
                            {isHindi ? "बाज़ार देखें · NSE ↗" : "Market updates · NSE ↗"}
                        </a>
                    </div>
                </div>
            </div>

            {/* Search Dropdown Form */}
            {isSearchOpen && (
                <div className="navbar-search">
                    <div className="navbar-container">
                        <form action={`/${lang}/search`} className="search-form">
                            <input
                                type="search"
                                name="q"
                                placeholder={isHindi ? "खबरें खोजें..." : "Search news..."}
                                className="search-input" required aria-label={isHindi ? "खबरें खोजें" : "Search news"} onKeyDown={e => { if (e.key === "Escape") setIsSearchOpen(false); }}
                                autoFocus
                            />
                            <button type="submit" className="search-submit" aria-label={isHindi ? "खोजें" : "Submit search"}>
                                <Search size={20} />
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* 3. Primary Category Navigation Bar */}
            <nav className="primary-nav-bar">
                <div className="primary-nav-inner">
                    {/* Active Home Icon */}
                    <Link prefetch={false} href={`/${lang}`} className="nav-home-btn" aria-label="Home">
                        <Home size={18} />
                    </Link>

                    {/* Horizontal Categories Scroll */}
                    <div className="primary-nav-list" ref={rail}>
                        <Link prefetch={false} href={`/${lang}`} aria-current={active("/")} className="primary-nav-link rail-home">{isHindi ? "होम" : "Home"}</Link>
                        {mainNavItems.map((item) => (
                            <Link prefetch={false}
                                key={item.href}
                                href={`/${lang}${item.href}`}
                                className="primary-nav-link" aria-current={active(item.href)}
                            >
                                {isHindi ? item.labelHi : item.label}
                            </Link>
                        ))}
                    </div>

                    {/* All Categories Drawer Trigger */}
                    <button
                        onClick={openMenu} aria-expanded={isMenuOpen}
                        className="nav-menu-btn"
                        aria-label="Toggle Category Menu"
                    >
                        <Menu size={20} />
                    </button>
                </div>
            </nav>

            {isMenuOpen && (
                <dialog className="news-drawer" ref={drawer} aria-label={isHindi ? "मेन्यू" : "Menu"}
                    onCancel={() => setIsMenuOpen(false)}
                    onClick={e => { if (e.target === e.currentTarget) setIsMenuOpen(false); }}>
                    <div className="drawer-body" onClick={e => {
                        if ((e.target as Element).closest("a")) setIsMenuOpen(false);
                    }}>
                        <div className="drawer-header">
                            <KaalchakraLogo lang={lang} size="sm" showTagline={false} />
                            <button onClick={() => setIsMenuOpen(false)} aria-label="Close menu"><X /></button>
                        </div>
                        <div className="drawer-settings">
                            <LanguageToggle lang={lang} alternatePath={alternatePath} />
                            <ThemeToggle />
                        </div>
                        <nav>
                            <Link prefetch={false} href={`/${lang}`} aria-current={active("/")}><Home size={18} />{isHindi ? "होम" : "Home"}</Link>
                            {mainNavItems.map(item => {
                                const Icon = icons[item.href as keyof typeof icons] || Newspaper;
                                return <Link prefetch={false} key={item.href} href={`/${lang}${item.href}`} aria-current={active(item.href)}>
                                    <Icon size={18} /> {isHindi ? item.labelHi : item.label}
                                </Link>;
                            })}
                            <Link prefetch={false} href={`/${lang}/e-paper`}><FileText size={18} />{isHindi ? "ई-पेपर" : "E-Paper"}</Link>
                        </nav>
                        <nav>
                            <Link prefetch={false} href={`/${lang}/about`}><Info size={17} />{isHindi ? "हमारे बारे में" : "About us"}</Link>
                            <Link prefetch={false} href={`/${lang}/contact`}><Phone size={17} />{isHindi ? "संपर्क करें" : "Contact"}</Link>
                            <Link prefetch={false} href={`/${lang}/privacy-policy`}><Shield size={17} />{isHindi ? "गोपनीयता नीति" : "Privacy"}</Link>
                            <Link prefetch={false} href={`/${lang}/terms`}><FileCheck size={17} />{isHindi ? "नियम व शर्तें" : "Terms"}</Link>
                            <Link prefetch={false} href="/admin/login"><User size={17} />{isHindi ? "एडमिन लॉग इन" : "Admin login"}</Link>
                        </nav>
                        <div className="drawer-socials">
                            <a href={siteConfig.social.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube"><Youtube /></a>
                            <a href={siteConfig.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Instagram /></a>
                            <a href={siteConfig.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook"><Facebook /></a>
                        </div>
                    </div>
                </dialog>
            )}
        </header>
    );
}

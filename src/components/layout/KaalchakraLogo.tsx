import Link from "next/link";
import Image from "next/image";
import type { SupportedLanguage } from "@/lib/utils";

interface KaalchakraLogoProps {
    lang?: SupportedLanguage;
    size?: "sm" | "md" | "lg";
    showTagline?: boolean;
    className?: string;
}

export function KaalchakraLogo({
    lang = "hindi",
    size = "md",
    showTagline = true,
    className = "",
}: KaalchakraLogoProps) {
    const hindi = lang === "hindi";
    const side = { sm: 54, md: 68, lg: 116 }[size];
    const name = hindi ? "कालचक्र" : "Kaalchakra";
    const tagline = hindi ? "ख़बर नहीं, हक़ीक़त" : "Beyond the headlines";
    return (
        <Link prefetch={false} href={`/${lang}`} lang={hindi ? "hi" : "en"}
            className={`kaalchakra-brand kaalchakra-brand--${size} ${className}`}>
            <Image src="/kaalchakra.svg" alt="" width={side} height={side}
                className="kaalchakra-mark" unoptimized loading={size === "lg" ? "eager" : "lazy"} />
            <span className="kaalchakra-wordmark">
                <strong>{name}</strong>
                {showTagline && <small>{tagline}</small>}
            </span>
            <span className="sr-only">{hindi ? "होम" : "Home"}</span>
        </Link>
    );
}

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
    const side = { sm: 80, md: 96, lg: 126 }[size];
    return (
        <Link prefetch={false} href={`/${lang}`} aria-label={hindi ? "कालचक्र होम" : "Kaalchakra home"}
            className={`kaalchakra-brand inline-flex flex-col items-center ${className}`}>
            <Image src="/kaalchakra.svg" alt="कालचक्र" width={side} height={side}
                className="kaalchakra-mark" unoptimized loading={size === "lg" ? "eager" : "lazy"} />
            <span className="compact-wordmark" aria-hidden="true">
                {hindi ? "कालचक्र" : "Kaalchakra"}
                <small>{hindi ? "ख़बर नहीं, हक़ीक़त" : "Beyond the headlines"}</small>
            </span>
            {showTagline && (
                <span className="text-xs font-medium mt-0.5">
                    {hindi ? "ख़बर नहीं, हक़ीक़त" : "Beyond the headlines"}
                </span>
            )}
        </Link>
    );
}

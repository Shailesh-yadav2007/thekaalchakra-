import Image from "next/image";

// Only use the optimizer for public Supabase objects allowed in next.config.
// Older uploads can still live on other hosts.
export function NewsImage({ src, alt, className, sizes, priority = false }: {
    src: string; alt: string; className?: string; sizes: string; priority?: boolean;
}) {
    const optimize = /^https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/v1\/object\/public\//i.test(src);
    const attrs = {
        src, alt, className, decoding: "async" as const,
        loading: priority ? "eager" as const : "lazy" as const,
        fetchPriority: priority ? "high" as const : "auto" as const,
    };
    if (!optimize) return <img {...attrs} />;
    return <Image {...attrs} width={1200} height={750} sizes={sizes} />;
}

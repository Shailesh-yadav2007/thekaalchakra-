import sanitize from "sanitize-html";
import { extractYouTubeId } from "./youtube";

export function cleanArticle(html: string, hindi = false) {
    return sanitize(html, {
        allowedTags: [...sanitize.defaults.allowedTags, "img", "s", "u", "mark"],
        allowedAttributes: {
            a: ["href", "title", "rel", "target", "data-video"],
            img: ["src", "title", "alt", "width", "height", "loading"],
        },
        allowedSchemes: ["https", "http", "mailto", "tel"],
        allowProtocolRelative: false,
        transformTags: {
            img: (_, attrs) => ({ tagName: "img", attribs: { ...attrs, loading: "lazy" } }),
            iframe: (_, attrs) => {
                const id = extractYouTubeId(attrs.src || "");
                if (!id) return { tagName: "span", attribs: {} as Record<string, string> };
                // A valid, accessible watch link also works before JavaScript loads.
                return {
                    tagName: "a",
                    attribs: { href: "https://www.youtube.com/watch?v=" + id, "data-video": "youtube" },
                    text: hindi ? "वीडियो चलाएँ" : "Play video",
                };
            },
        },
    });
}

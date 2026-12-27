import sanitize from "sanitize-html";
import { extractYouTubeId } from "./youtube";

export function cleanArticle(html: string) {
    return sanitize(html, {
        allowedTags: [...sanitize.defaults.allowedTags, "img", "iframe", "s", "u", "mark"],
        allowedAttributes: {
            a: ["href", "title", "rel", "target"],
            img: ["src", "title", "alt", "width", "height", "loading"],
            iframe: ["src", "title", "loading", "allowfullscreen", "allow"],
        },
        allowedSchemes: ["https", "http", "mailto", "tel"],
        allowProtocolRelative: false,
        allowedIframeHostnames: ["www.youtube-nocookie.com"],
        transformTags: {
            iframe: (_, attrs) => {
                const id = extractYouTubeId(attrs.src || "");
                if (!id) return { tagName: "span", attribs: {} as Record<string, string> };
                return { tagName: "iframe", attribs: {
                    src: "https://www.youtube-nocookie.com/embed/" + id,
                    title: "YouTube video", loading: "lazy", allowfullscreen: "true",
                    allow: "encrypted-media; picture-in-picture; fullscreen",
                }};
            },
        },
    });
}

/**
 * Default categories to seed into the database.
 */
export const defaultCategories = [
    { nameEn: "Politics", nameHi: "राजनीति", slugEn: "politics", slugHi: "rajniti", sortOrder: 1 },
    { nameEn: "India", nameHi: "भारत", slugEn: "india", slugHi: "bharat", sortOrder: 2 },
    { nameEn: "World", nameHi: "विश्व", slugEn: "world", slugHi: "vishwa", sortOrder: 3 },
    { nameEn: "Business", nameHi: "व्यापार", slugEn: "business", slugHi: "vyapar", sortOrder: 4 },
    { nameEn: "Technology", nameHi: "तकनीक", slugEn: "technology", slugHi: "takneek", sortOrder: 5 },
    { nameEn: "Sports", nameHi: "खेल", slugEn: "sports", slugHi: "khel", sortOrder: 6 },
    { nameEn: "Entertainment", nameHi: "मनोरंजन", slugEn: "entertainment", slugHi: "manoranjan", sortOrder: 7 },
    { nameEn: "Lifestyle", nameHi: "जीवनशैली", slugEn: "lifestyle", slugHi: "jeevanshaili", sortOrder: 8 },
    { nameEn: "Editorial", nameHi: "सम्पादकीय", slugEn: "editorial", slugHi: "sampadkiya", sortOrder: 9 },
    { nameEn: "Health", nameHi: "स्वास्थ्य", slugEn: "health", slugHi: "swasthya", sortOrder: 10 },
    { nameEn: "Education", nameHi: "शिक्षा", slugEn: "education", slugHi: "shiksha", sortOrder: 11 },
] as const;

// Menu URLs, historical slugs and both language versions refer to the same section.
// A database category matching the requested slug always has priority.
const sections = [
    ...defaultCategories,
    { nameEn: "State", nameHi: "राज्य", slugEn: "state", slugHi: "rajya" },
    { nameEn: "Special", nameHi: "विशेष", slugEn: "special", slugHi: "vishesh" },
];

const aliases: Record<string, string[]> = {
    india: ["desh", "national"],
    editorial: ["opinion", "vichar"],
    state: ["states", "local"],
    technology: ["tech"],
};

export function sectionForSlug(slug: string) {
    for (const section of sections) {
        const variants = [section.slugEn, section.slugHi, ...(aliases[section.slugEn] ?? [])];
        if (variants.includes(slug)) return { ...section, variants };
    }
    return null;
}

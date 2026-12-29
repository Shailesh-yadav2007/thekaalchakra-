import { notFound, redirect } from "next/navigation";
import { isValidLanguage } from "@/lib/utils";

// Keep older bookmarks pointing to the same archive as the masthead.
export default async function ENewspaperPage({ params }: { params: Promise<{ lang: string }> }) {
    const { lang } = await params;
    if (!isValidLanguage(lang)) notFound();
    redirect(`/${lang}/e-paper`);
}

"use client";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// Configure worker strictly on client side to avoid DOMMatrix SSR errors
if (typeof window !== "undefined") {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
}

export default function PaperCover({ url }: { url: string }) {
    return (
        <Document
            file={url}
            loading={
                <div className="absolute inset-0 flex items-center justify-center text-sm text-gray-400">
                    Loading cover...
                </div>
            }
            error={
                <div className="absolute inset-0 flex items-center justify-center text-sm text-red-400">
                    Viewer Error
                </div>
            }
            className="w-full flex justify-center h-full"
        >
            <Page
                pageNumber={1}
                width={300} // Approximate width to fit grid
                renderTextLayer={false}
                renderAnnotationLayer={false}
                loading=""
                className="shadow-sm max-w-full"
            />
        </Document>
    );
}

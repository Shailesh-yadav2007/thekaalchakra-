"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, X, ZoomIn, ZoomOut } from "lucide-react";
import { Document, Page, pdfjs } from "react-pdf";
import { editionDate, type Edition } from "@/lib/epaper-archive";

pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();

export default function PaperReader({ paper, hi, close }: {
    paper: Edition; hi: boolean; close: () => void;
}) {
    const dialog = useRef<HTMLDialogElement>(null);
    const scroll = useRef<HTMLDivElement>(null);
    const [painted, setPainted] = useState("");
    const [failed, setFailed] = useState(false);
    const [width, setWidth] = useState(0);
    const [page, setPage] = useState(1);
    const [pages, setPages] = useState(0);
    const [zoom, setZoom] = useState(1);
    useEffect(() => {
        const modal = dialog.current!, area = scroll.current!;
        const saved = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        modal.showModal();
        const resize = new ResizeObserver(() => setWidth(Math.min(960, area.clientWidth)));
        resize.observe(area);
        return () => {
            resize.disconnect();
            document.body.style.overflow = saved;
            modal.close();
        };
    }, []);
    useEffect(() => { scroll.current?.scrollTo(0, 0); }, [page]);
    const loading = <div className="bg-slate-800 text-white p-6 text-center">{hi ? "अंक खुल रहा है…" : "Opening edition…"}</div>;
    const fallback = <a className="block bg-slate-800 text-white p-6 text-center underline" href={paper.pdfUrl} target="_blank" rel="noopener noreferrer">
        {hi ? "मूल PDF खोलें" : "Open original PDF"}
    </a>;
    const control = "grid place-items-center w-11 h-11 rounded-lg hover:bg-white/15 disabled:opacity-35";
    const canvasWidth = Math.round(Math.min(width * zoom, 1900));
    const frame = page + "/" + canvasWidth;
    return (
        <dialog ref={dialog} aria-labelledby="paper-title" onCancel={e => { e.preventDefault(); close(); }}
            className="m-auto w-screen h-dvh max-h-none max-w-none bg-slate-800 text-white backdrop:bg-black/75">
            <div className="flex h-full flex-col">
                <div className="flex items-center gap-2 justify-between bg-slate-950 px-3 pt-[env(safe-area-inset-top)]">
                    <strong id="paper-title" className="text-sm">{editionDate(paper.day, hi)}</strong>
                    <a className="flex items-center gap-1 min-h-11 text-sm underline ml-auto" href={paper.pdfUrl}
                        target="_blank" rel="noopener noreferrer">PDF <ExternalLink size={16} /></a>
                    <button onClick={close} className={control} aria-label={hi ? "बंद करें" : "Close"}><X /></button>
                </div>
                <div className="flex-1 overflow-auto overscroll-contain" ref={scroll}>
                    {failed ? fallback : <Document file={paper.pdfUrl} onLoadSuccess={pdf => setPages(pdf.numPages)}
                        loading={loading} error={fallback}>
                        {width > 0 && <Page className="mx-auto w-fit" key={page}
                            onRenderSuccess={() => setPainted(frame)} onRenderError={() => setFailed(true)}
                            onLoadError={() => setFailed(true)} loading={loading} error={fallback}
                            pageNumber={page} width={canvasWidth}
                            devicePixelRatio={Math.min(window.devicePixelRatio, 2, 2100 / canvasWidth)}
                            renderAnnotationLayer={false} renderTextLayer={false} />}
                    </Document>}
                    {pages > 0 && !failed && painted !== frame &&
                        <span role="status" className="fixed left-1/2 top-1/2 -translate-x-1/2 bg-slate-950/90 text-white rounded-md px-4 py-2">
                            {hi ? "पन्ना खुल रहा है…" : "Loading page…"}
                        </span>}
                </div>
                <div className="bg-slate-950 flex items-center justify-center gap-1 py-1 pb-[max(4px,env(safe-area-inset-bottom))]">
                    <button className={control} aria-label={hi ? "पिछला पन्ना" : "Previous page"}
                        disabled={page === 1} onClick={() => setPage(page - 1)}><ChevronLeft /></button>
                    <span className="min-w-14 text-center tabular-nums" aria-live="polite">{page} / {pages || paper.pages || "…"}</span>
                    <button className={control} aria-label={hi ? "अगला पन्ना" : "Next page"}
                        disabled={page >= pages} onClick={() => setPage(page + 1)}><ChevronRight /></button>
                    <button className={control} aria-label={hi ? "छोटा करें" : "Zoom out"}
                        disabled={zoom <= 1} onClick={() => setZoom(zoom - 0.5)}><ZoomOut size={21} /></button>
                    <button className={control} aria-label={hi ? "बड़ा करें" : "Zoom in"}
                        disabled={zoom >= 5 || canvasWidth >= 1900} onClick={() => setZoom(zoom + 0.5)}><ZoomIn size={21} /></button>
                </div>
            </div>
        </dialog>
    );
}

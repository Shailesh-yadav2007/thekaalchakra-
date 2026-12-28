"use client";
import { useEffect, useRef } from "react";

export default function ReadingProgress() {
    const bar = useRef<HTMLDivElement>(null);
    useEffect(() => {
        let frame = 0;
        function update() {
            frame = 0;
            const height = document.documentElement.scrollHeight - window.innerHeight;
            const fraction = height > 0 ? Math.min(1, Math.max(0, window.scrollY / height)) : 0;
            if (bar.current) bar.current.style.transform = "scaleX(" + fraction + ")";
        }
        function schedule() { if (!frame) frame = requestAnimationFrame(update); }
        update();
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", schedule);
            window.removeEventListener("resize", schedule);
        };
    }, []);
    return <div aria-hidden="true" ref={bar} className="reading-progress" />;
}

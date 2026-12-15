"use client";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * Depth-based motion for full-bleed environments: slow vertical parallax on
 * scroll and a few pixels of drift toward the pointer. Disabled for reduced motion.
 */
export function Parallax({ children, className, scroll = 0.22, pointer = 14 }: { children: ReactNode; className?: string; scroll?: number; pointer?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fine = matchMedia("(pointer: fine)").matches;
    let raf = 0, tx = 0, ty = 0, cx = 0, cy = 0, sy = 0, visible = true;
    const host = el.parentElement!;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(host);
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / innerWidth - 0.5) * -pointer;
      ty = (e.clientY / innerHeight - 0.5) * -pointer * 0.6;
    };
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      const r = host.getBoundingClientRect();
      sy = -r.top * scroll;
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      el.style.transform = `translate3d(${cx.toFixed(2)}px, ${(sy + cy).toFixed(2)}px, 0) scale(1.08)`;
    };
    if (fine) window.addEventListener("pointermove", onMove, { passive: true });
    loop();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [scroll, pointer]);
  return (
    <div ref={ref} className={className} style={{ transform: "scale(1.08)", willChange: "transform" }}>
      {children}
    </div>
  );
}

"use client";
import { useRef, type ReactNode } from "react";

/** Artwork that responds subtly to the pointer: a few degrees of tilt and a moving light. */
export function Tilt({ children, className, max = 3 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const raf = useRef(0);
  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current!;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      el.style.setProperty("--rx", `${(-y * max).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${(x * max).toFixed(2)}deg`);
      el.style.setProperty("--lx", `${((x + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty("--ly", `${((y + 0.5) * 100).toFixed(1)}%`);
    });
  };
  const leave = () => {
    const el = ref.current!;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };
  return (
    <div className={className} style={{ perspective: "1400px" }} onPointerMove={move} onPointerLeave={leave}>
      <div
        ref={ref}
        className="relative transition-transform duration-500 ease-[var(--ease-out-expo)]"
        style={{ transform: "rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))", transformStyle: "preserve-3d" }}
      >
        {children}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mix-blend-soft-light"
          style={{ background: "radial-gradient(40% 50% at var(--lx,50%) var(--ly,40%), rgba(255,255,255,0.22), transparent 70%)" }}
        />
      </div>
    </div>
  );
}

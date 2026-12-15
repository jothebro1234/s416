"use client";
import { useEffect, useRef } from "react";

/** Sparse airborne particles drifting through light. Pauses offscreen; off for reduced motion. */
export function Dust({ density = 70, className }: { density?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    let w = 0, h = 0, raf = 0, visible = true;
    const count = innerWidth < 768 ? Math.round(density * 0.45) : density;
    const ps = Array.from({ length: count }, () => ({
      x: Math.random(), y: Math.random(), z: 0.3 + Math.random() * 0.7,
      vx: (Math.random() - 0.5) * 0.00006, vy: -0.00002 - Math.random() * 0.00005, p: Math.random() * Math.PI * 2,
    }));
    const resize = () => {
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(c);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting)); io.observe(c);
    let last = performance.now();
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      if (!visible) return;
      const dt = Math.min(64, t - last); last = t;
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        p.x += p.vx * dt; p.y += p.vy * dt * p.z; p.p += dt * 0.0006;
        if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
        if (p.x < -0.02) p.x = 1.02; else if (p.x > 1.02) p.x = -0.02;
        const a = (0.18 + 0.22 * Math.sin(p.p)) * p.z;
        ctx.fillStyle = `rgba(226,232,236,${a.toFixed(3)})`;
        const s = 0.6 + p.z * 1.1;
        ctx.fillRect(p.x * w + Math.sin(p.p) * 6, p.y * h, s, s);
      }
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [density]);
  return <canvas ref={ref} aria-hidden="true" className={className} />;
}

"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { nav, site } from "@/content/site";
import { Wordmark } from "@/components/ui/wordmark";
import { useLive } from "@/components/live/live-provider";
import { cn } from "@/lib/cn";

export function SiteHeader() {
  const { status } = useLive();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 24);
        setHidden(y > 480 && y > last + 2);
        if (y < last - 2) setHidden(false);
        last = y;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-[transform,background-color,border-color] duration-500 ease-[var(--ease-out-expo)]",
        scrolled ? "border-white/10 bg-obsidian/90 backdrop-blur-md" : "border-transparent bg-transparent",
        hidden && "-translate-y-full",
      )}
    >
      <div className="shell flex h-[var(--header-h)] items-center justify-between gap-4">
        <a href="#next" className="group flex items-center gap-3 md:gap-4" aria-label={`${site.fullName} — top of page`}>
          <Image src="/brand/site-416-insignia.png" alt="" width={499} height={499} preload sizes="36px" className="h-8 w-8 transition-transform duration-500 group-hover:rotate-[-8deg] md:h-9 md:w-9" />
          <span className="hidden sm:block"><Wordmark className="text-[1.75rem] text-bone" /></span>
          <span className="hidden h-6 w-px bg-white/20 lg:block" aria-hidden="true" />
          <span className="meta hidden text-muted lg:block">{site.descriptor}</span>
        </a>

        <nav aria-label="Sections">
          <ul className="flex items-center gap-4 sm:gap-7">
            {nav.map((item, i) => (
              <li key={item.href} className={cn(i === 0 && "max-sm:hidden")}>
                <a href={item.href} className="meta-l py-2 text-[0.6875rem] text-muted transition-colors hover:text-bone sm:text-[0.75rem]">
                  {item.label}
                </a>
              </li>
            ))}
            {status === "live" && (
              <li>
                <a href="#next" className="meta-l flex items-center gap-2 border border-red-hot/60 px-2.5 py-1.5 text-[0.6875rem] text-bone">
                  <span className="live-dot" aria-hidden="true" /> Live
                </a>
              </li>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
}

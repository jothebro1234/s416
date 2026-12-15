"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { nav, site } from "@/content/site";
import { Wordmark } from "@/components/ui/wordmark";
import { SessionBanner } from "@/components/live/session-banner";
import { cn } from "@/lib/cn";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <SessionBanner />
      <div className={cn("border-b transition-[background-color,border-color] duration-500", scrolled ? "border-white/10 bg-obsidian/90 backdrop-blur-md" : "border-transparent bg-transparent")}>
        <div className="shell flex h-[var(--header-h)] items-center justify-between gap-4">
          <a href="#broadcast" className="group flex items-center gap-3 md:gap-4" aria-label={`${site.fullName} — top of page`}>
            <Image src="/brand/site-416-insignia.png" alt="" width={499} height={499} preload sizes="36px" className="h-8 w-8 transition-transform duration-500 group-hover:rotate-[-8deg] md:h-9 md:w-9" />
            <span className="hidden sm:block"><Wordmark className="text-[1.75rem] text-bone" /></span>
            <span className="hidden h-6 w-px bg-white/20 lg:block" aria-hidden="true" />
            <span className="meta hidden text-muted lg:block">{site.descriptor}</span>
          </a>
          <nav aria-label="Sections">
            <ul className="flex items-center gap-5 sm:gap-7">
              {nav.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="meta-l py-2 text-[0.6875rem] text-muted transition-colors hover:text-bone sm:text-[0.75rem]">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
}

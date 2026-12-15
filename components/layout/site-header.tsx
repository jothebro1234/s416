"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nav, site } from "@/content/site";
import { Wordmark } from "@/components/ui/wordmark";
import { Action } from "@/components/ui/action";
import { cn } from "@/lib/cn";

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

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

  // close on route change
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    menuRef.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
      if (e.key === "Tab" && menuRef.current) {
        const f = menuRef.current.querySelectorAll<HTMLElement>("a, button");
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[transform,background-color,border-color] duration-500 ease-[var(--ease-out-expo)]",
          "border-b",
          scrolled || open || pathname.startsWith("/guidelines") ? "border-white/10 bg-obsidian/95 backdrop-blur-md" : "border-transparent bg-transparent",
          hidden && !open && "-translate-y-full",
        )}
      >
        <div className="shell flex h-[var(--header-h)] items-center justify-between gap-6">
          <Link href="/" className="group flex items-center gap-4" aria-label={`${site.fullName} — home`}>
            <Image src="/brand/site-416-insignia.png" alt="" width={499} height={499} preload sizes="36px" className="h-9 w-9 transition-transform duration-500 group-hover:rotate-[-8deg]" />
            <Wordmark className="text-[1.75rem] text-bone" />
            <span className="hidden h-6 w-px bg-white/20 sm:block" aria-hidden="true" />
            <span className="meta hidden text-muted sm:block">{site.descriptor}</span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
            <ul className="flex items-center gap-7">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={cn(
                      "meta-l relative py-2 text-[0.75rem] transition-colors duration-200",
                      isActive(item.href) ? "text-bone" : "text-muted hover:text-bone",
                    )}
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute -bottom-0.5 left-0 h-[2px] bg-red-hot transition-[width] duration-300 ease-[var(--ease-out-expo)]",
                        isActive(item.href) ? "w-4" : "w-0",
                      )}
                    />
                  </Link>
                </li>
              ))}
            </ul>
            <Action href="/join" className="min-h-10 px-4 text-[0.6875rem]">Join</Action>
          </nav>

          <button
            ref={toggleRef}
            type="button"
            className="meta-l flex min-h-11 items-center gap-3 text-bone lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span>{open ? "Close" : "Menu"}</span>
            <span aria-hidden="true" className="relative block h-3 w-6">
              <span className={cn("absolute left-0 h-px w-6 bg-current transition-transform duration-300", open ? "top-1.5 rotate-45" : "top-0.5")} />
              <span className={cn("absolute left-0 h-px w-6 bg-current transition-transform duration-300", open ? "top-1.5 -rotate-45" : "top-2.5")} />
            </span>
          </button>
        </div>
      </header>

      <div
        id="mobile-menu"
        ref={menuRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        className={cn(
          "fixed inset-0 z-40 flex flex-col bg-obsidian pt-[var(--header-h)] lg:hidden",
          "transition-[clip-path,visibility] duration-[600ms] ease-[var(--ease-door)]",
          open ? "visible [clip-path:inset(0_0_0_0)]" : "invisible [clip-path:inset(0_0_100%_0)]",
        )}
      >
        <Image src="/images/env/hero-tall.jpg" alt="" fill sizes="100vw" className="object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-b from-obsidian via-obsidian/70 to-obsidian" />
        <nav aria-label="Mobile" className="shell relative flex flex-1 flex-col justify-center py-10">
          <ul className="flex flex-col">
            {[{ href: "/", label: "Home" }, ...nav].map((item, i) => (
              <li key={item.href} className="border-b border-white/10">
                <Link
                  href={item.href}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className="group flex items-baseline justify-between py-3.5"
                  style={{ transitionDelay: open ? `${120 + i * 45}ms` : "0ms" }}
                >
                  <span className={cn("display display-m transition-colors", pathname === item.href ? "text-bone" : "text-bone/70 group-hover:text-bone")}>
                    {item.label}
                  </span>
                  <span className="meta text-muted tabular">{String(i + 1).padStart(2, "0")}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="shell relative flex flex-wrap gap-x-8 gap-y-3 pb-8">
          <Action href={site.links.discord} variant="line" pendingLabel="Invite coming soon">Discord</Action>
          <Action href={site.links.robloxGroup} variant="line" pendingLabel="Link coming soon">Roblox Group</Action>
        </div>
      </div>
    </>
  );
}

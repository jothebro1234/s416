"use client";
import { useEffect, useId, useRef, useState } from "react";
import type { OperationEvent } from "@/content/events";
import { googleCalendarUrl, icsFor } from "@/lib/calendar";
import { Calendar, Download, ArrowUpRight } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/** "Add to calendar" with Google Calendar and a downloadable .ics file. */
export function CalendarActions({ event, className, tone = "dark" }: { event: OperationEvent; className?: string; tone?: "dark" | "light" }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);
  const item = cn("flex min-h-12 items-center justify-between gap-6 px-4 text-sm transition-colors", tone === "dark" ? "hover:bg-white/8" : "hover:bg-black/5");
  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        type="button"
        className="btn btn--ghost w-full"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
      >
        <span>Add to calendar</span>
        <Calendar className="btn__icon" />
      </button>
      <div
        id={id}
        hidden={!open}
        className={cn("absolute left-0 right-0 top-full z-20 mt-1 min-w-60 border", tone === "dark" ? "border-white/15 bg-charcoal" : "border-black/15 bg-paper text-ink")}
      >
        <a className={item} href={googleCalendarUrl(event)} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
          Google Calendar <ArrowUpRight />
        </a>
        <button
          type="button"
          className={cn(item, "w-full border-t text-left", tone === "dark" ? "border-white/10" : "border-black/10")}
          onClick={() => {
            // Built in the browser so it always matches the current session details.
            const url = URL.createObjectURL(new Blob([icsFor(event)], { type: "text/calendar;charset=utf-8" }));
            const a = document.createElement("a");
            a.href = url;
            a.download = `site-416-${event.slug}.ics`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            setOpen(false);
          }}
        >
          Apple, Outlook &amp; others (.ics) <Download />
        </button>
      </div>
    </div>
  );
}

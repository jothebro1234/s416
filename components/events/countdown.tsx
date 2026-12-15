"use client";
import type { OperationEvent } from "@/content/events";
import { useNow } from "@/lib/use-now";
import { resolveStatus } from "@/lib/events";
import { pad, splitDuration } from "@/lib/time";
import { cn } from "@/lib/cn";

/** Countdown set as type: digits on one baseline with small unit marks. */
export function Countdown({ event, size = "l", className }: { event: OperationEvent; size?: "m" | "l" | "xl"; className?: string }) {
  const now = useNow();
  const start = Date.parse(event.start);
  const status = now === null ? null : resolveStatus(event, now);
  const digit = cn("display tabular", size === "xl" ? "text-[clamp(3.25rem,6.6vw,7.5rem)]" : size === "l" ? "text-[clamp(2.75rem,5.5vw,5rem)]" : "text-[clamp(2rem,3.4vw,3rem)]");
  const unit = "meta ml-1 mr-4 text-current/55 md:mr-6";

  if (status === null || status === "scheduled") {
    const t = splitDuration(now === null ? 0 : start - now);
    const parts: [string, string][] = [[pad(t.d), "d"], [pad(t.h), "h"], [pad(t.m), "m"], [pad(t.s), "s"]];
    return (
      <div className={cn("flex flex-wrap items-baseline", className)} role="timer" aria-live="off" aria-label={now === null ? "Countdown" : `Begins in ${t.d} days ${t.h} hours ${t.m} minutes`}>
        {parts.map(([v, u]) => (
          <span key={u} className="flex items-baseline">
            <span className={cn(digit, now === null && "opacity-30")}>{v}</span>
            <span className={unit} aria-hidden="true">{u}</span>
          </span>
        ))}
      </div>
    );
  }
  if (status === "live") {
    const t = splitDuration(now! - start);
    return (
      <div className={cn("flex flex-wrap items-baseline gap-x-5 gap-y-2", className)} role="status">
        <span className={cn(digit, "text-red-hot")}>Live now</span>
        <span className="meta-l text-current/70">Started {t.h > 0 ? `${t.h} h ` : ""}{t.m} min ago</span>
      </div>
    );
  }
  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-5", className)} role="status">
      <span className={cn(digit, "text-current/45")}>{status === "cancelled" ? "Cancelled" : "Concluded"}</span>
    </div>
  );
}

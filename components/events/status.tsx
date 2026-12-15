"use client";
import type { OperationEvent } from "@/content/events";
import { useNow } from "@/lib/use-now";
import { resolveStatus, statusLabel } from "@/lib/events";
import { cn } from "@/lib/cn";

export function EventStatus({ event, className }: { event: OperationEvent; className?: string }) {
  const now = useNow();
  const s = now === null ? (event.statusOverride ?? "scheduled") : resolveStatus(event, now);
  return (
    <span className={cn("meta inline-flex items-center gap-2.5", className)}>
      <span
        aria-hidden="true"
        className={cn(
          "h-2 w-2",
          s === "live" && "bg-red-hot motion-safe:animate-[breathe_2.4s_ease-in-out_infinite] [--breathe-min:0.45] [--breathe-max:1]",
          s === "scheduled" && "bg-current",
          s === "completed" && "border border-current",
          s === "cancelled" && "bg-transparent outline outline-1 outline-current [background:linear-gradient(45deg,transparent_45%,currentColor_45%,currentColor_55%,transparent_55%)]",
        )}
      />
      {statusLabel[s]}
    </span>
  );
}

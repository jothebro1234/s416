"use client";
import Link from "next/link";
import { useNow } from "@/lib/use-now";
import { upcomingEvents, resolveStatus } from "@/lib/events";
import type { OperationEvent } from "@/content/events";
import { utcParts } from "@/lib/time";
import { ArrowRight } from "@/components/ui/icons";

/** One-line link from the permanent hero into the next scheduled operation. */
export function NextOperationRail({ fallback }: { fallback: OperationEvent | null }) {
  const now = useNow();
  const e = now === null ? fallback : upcomingEvents(now)[0] ?? null;
  if (!e) {
    return <span className="meta text-muted">No operation currently scheduled</span>;
  }
  const live = now !== null && resolveStatus(e, now) === "live";
  const u = utcParts(new Date(e.start));
  return (
    <Link href={`/operations/${e.slug}`} className="group meta flex items-center gap-3 text-bone/80 transition-colors hover:text-bone">
      <span className={live ? "text-red-hot" : "text-muted"}>{live ? "Live now" : "Next operation"}</span>
      <span aria-hidden="true" className="h-px w-6 bg-white/30" />
      <span className="text-bone">{e.title}</span>
      <span className="hidden text-muted sm:inline">{u.weekdayShort} {u.day} {u.monthShort} · {u.time} UTC</span>
      <ArrowRight className="transition-transform group-hover:translate-x-1" />
    </Link>
  );
}

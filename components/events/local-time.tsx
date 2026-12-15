"use client";
import { useSyncExternalStore } from "react";
import { localParts, utcParts } from "@/lib/time";
import { cn } from "@/lib/cn";

const noop = () => () => {};

/** The event time in the visitor's timezone, with the UTC reference alongside. */
export function LocalTime({ iso, className, layout = "stack" }: { iso: string; className?: string; layout?: "stack" | "inline" }) {
  const d = new Date(iso);
  const utc = utcParts(d);
  const local = useSyncExternalStore(noop, () => JSON.stringify(localParts(d)), () => null);
  const l = local ? (JSON.parse(local) as ReturnType<typeof localParts>) : null;
  const sameAsUtc = l?.tz === "UTC" || l?.tz === "Etc/UTC";

  if (layout === "inline") {
    return (
      <span className={className}>
        {l && !sameAsUtc ? `${l.weekday.slice(0, 3)} ${l.date}, ${l.time} ${l.tzName}` : `${utc.weekdayShort} ${utc.day} ${utc.month}, ${utc.time} UTC`}
      </span>
    );
  }
  return (
    <dl className={cn("grid grid-cols-2 gap-x-8 gap-y-1", className)}>
      <div>
        <dt className="meta text-current/55">Your time{l && !sameAsUtc ? ` · ${l.tzCity}` : ""}</dt>
        <dd className="mt-2">
          <span className="display text-[clamp(1.9rem,3vw,2.75rem)] tabular">{l ? l.time : "—"}</span>
          <span className="meta-l ml-2 text-current/70">{l ? l.tzName : ""}</span>
          <span className="mt-1 block text-sm text-current/70">{l ? `${l.weekday}, ${l.date}` : "Detecting your timezone"}</span>
        </dd>
      </div>
      <div>
        <dt className="meta text-current/55">Reference</dt>
        <dd className="mt-2">
          <span className="display text-[clamp(1.9rem,3vw,2.75rem)] tabular">{utc.time}</span>
          <span className="meta-l ml-2 text-current/70">UTC</span>
          <span className="mt-1 block text-sm text-current/70">{utc.weekday}, {utc.day} {utc.month} {utc.year}</span>
        </dd>
      </div>
    </dl>
  );
}

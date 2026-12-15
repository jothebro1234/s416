"use client";
import { useSyncExternalStore } from "react";
import { pad, splitDuration, utcParts } from "@/lib/time";
import { cn } from "@/lib/cn";
import { useLive } from "./live-provider";

const noop = () => () => {};
const localFmt = new Intl.DateTimeFormat(undefined, { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZoneName: "short" });

/** Animated two-digit cell: the new value slides up through the cell on change. */
function Cell({ value, unit }: { value: string; unit: string }) {
  return (
    <span className="banner__cell">
      <span className="banner__num">
        {value.split("").map((ch, i) => (
          <span key={i} className="banner__digit">
            <span key={ch} className="banner__glyph">{ch}</span>
          </span>
        ))}
      </span>
      <span className="banner__unit">{unit}</span>
    </span>
  );
}

/** Thin notice bar above the header: the next session and its countdown, or the live / concluded state. */
export function SessionBanner() {
  const { event, status, now, links } = useLive();
  // Local time is only known in the browser.
  const local = useSyncExternalStore(noop, () => (event ? localFmt.format(new Date(event.start)) : ""), () => "");

  if (!event || !status) {
    return (
      <div className="banner">
        <div className="shell banner__row">
          <span className="banner__label">No session scheduled</span>
          <span className="banner__text max-sm:hidden">The next start-up will be announced in the Discord.</span>
          {links.discord && (
            <a href={links.discord} target="_blank" rel="noopener noreferrer" className="banner__link ml-auto">Join the Discord<span className="sr-only"> (opens in a new tab)</span></a>
          )}
        </div>
      </div>
    );
  }

  const start = Date.parse(event.start);
  const u = utcParts(new Date(event.start));

  if (status === "live" || status === "completed" || status === "cancelled") {
    const live = status === "live";
    const elapsed = live && now !== null && now >= start ? splitDuration(now - start) : null;
    return (
      <div className={cn("banner", live && "banner--live")}>
        <div className="shell banner__row">
          <span className="banner__label">
            {live && <span className="live-dot" aria-hidden="true" />}
            {live ? "Live now" : status === "completed" ? "Session concluded" : "Session cancelled"}
          </span>
          <span className="banner__title">{event.title}</span>
          {elapsed && <span className="banner__text tabular max-sm:hidden">{elapsed.h > 0 ? `${elapsed.h}:${pad(elapsed.m)}:${pad(elapsed.s)}` : `${pad(elapsed.m)}:${pad(elapsed.s)}`} elapsed</span>}
          {status !== "cancelled" && (
            <a href="#broadcast" className="banner__link ml-auto">{live ? "Watch" : "Replay"} ↓</a>
          )}
        </div>
      </div>
    );
  }

  const left = now === null ? null : Math.max(0, start - now);
  const t = splitDuration(left ?? 0);
  const final = left !== null && left < 60_000;
  return (
    <div className={cn("banner", final && "banner--final")}>
      <div className="shell banner__row">
        <span className="banner__label max-md:hidden">Next session</span>
        <span className="banner__title">{event.title}</span>
        <span
          className="banner__count"
          role="timer"
          aria-label={left === null ? `Begins ${u.weekday} ${u.day} ${u.month}, ${u.time} UTC` : `Begins in ${t.d} days, ${t.h} hours, ${t.m} minutes`}
        >
          {t.d > 0 && <Cell value={left === null ? "--" : pad(t.d)} unit="d" />}
          <Cell value={left === null ? "--" : pad(t.h)} unit="h" />
          <Cell value={left === null ? "--" : pad(t.m)} unit="m" />
          <Cell value={left === null ? "--" : pad(t.s)} unit="s" />
        </span>
        <span className="banner__text max-lg:hidden" suppressHydrationWarning>
          {local || `${u.weekdayShort} ${u.day} ${u.monthShort}, ${u.time} UTC`}
          <span className="text-bone/40"> · {u.time} UTC</span>
        </span>
        {links.discord && (
          <a href={links.discord} target="_blank" rel="noopener noreferrer" className="banner__link ml-auto max-sm:hidden">
            Join the Discord<span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
      </div>
    </div>
  );
}

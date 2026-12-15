"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import bundled from "@/live/status.json";
import { events, type EventStatus, type OperationEvent } from "@/content/events";
import { liveFeed, site } from "@/content/site";
import { useNow } from "@/lib/use-now";
import { eventEnd, featuredCandidate, resolveStatus, upcomingEvents } from "@/lib/events";

export type ProtocolCode = (typeof site.protocols)[number]["code"];

export interface LiveUpdate {
  time: string;
  text: string;
  type?: "info" | "alert" | "protocol";
}

export interface LiveStatus {
  event?: string;
  status: EventStatus | null;
  youtube: string;
  protocol: ProtocolCode;
  updates: LiveUpdate[];
}

interface LiveState {
  /** Visitor clock; null until hydrated. */
  now: number | null;
  /** The session the page is about (next upcoming, or the one the live file names). */
  event: OperationEvent | null;
  status: EventStatus | null;
  live: LiveStatus;
  /** YouTube video id, if a stream is configured. */
  videoId: string | null;
  /** Whether the feed has been confirmed from GitHub (vs the copy from the last build). */
  fresh: boolean;
}

const codes = site.protocols.map((p) => p.code) as readonly string[];

/** Validate the hand-edited JSON so a typo never breaks the page. */
export function normalize(raw: unknown): LiveStatus {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const statuses = ["scheduled", "live", "completed", "cancelled"];
  const protocol = typeof r.protocol === "string" ? r.protocol.trim().replace(/^code\s+/i, "") : "";
  const match = codes.find((c) => c.toLowerCase() === protocol.toLowerCase());
  return {
    event: typeof r.event === "string" ? r.event : undefined,
    status: typeof r.status === "string" && statuses.includes(r.status) ? (r.status as EventStatus) : null,
    youtube: typeof r.youtube === "string" ? r.youtube.trim() : "",
    protocol: (match ?? "Green") as ProtocolCode,
    updates: Array.isArray(r.updates)
      ? r.updates
          .filter((u): u is LiveUpdate => !!u && typeof u === "object" && typeof (u as LiveUpdate).text === "string" && !Number.isNaN(Date.parse((u as LiveUpdate).time)))
          .map((u): LiveUpdate => ({ time: u.time, text: u.text.trim(), type: u.type === "alert" || u.type === "protocol" ? u.type : "info" }))
          .sort((a, b) => Date.parse(b.time) - Date.parse(a.time))
      : [],
  };
}

/** Accepts any common YouTube URL form, or a bare 11-character id. */
export function youtubeId(input: string | null | undefined): string | null {
  if (!input) return null;
  const s = input.trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  const m = s.match(/(?:youtu\.be\/|[?&]v=|\/(?:live|embed|shorts|v)\/)([\w-]{11})/);
  return m ? m[1] : null;
}

const Ctx = createContext<LiveState | null>(null);

const feedUrl = `https://api.github.com/repos/${liveFeed.repo}/contents/${liveFeed.path}?ref=${liveFeed.branch}`;

export function LiveProvider({ children }: { children: ReactNode }) {
  const now = useNow();
  const [live, setLive] = useState<LiveStatus>(() => normalize(bundled));
  const [fresh, setFresh] = useState(false);

  // Poll the feed. Requests are conditional (ETag) via `cache: "no-cache"`, so unchanged
  // responses are 304s that don't count toward GitHub's unauthenticated rate limit.
  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    const near = () => {
      const t = Date.now();
      return events.some((e) => t > Date.parse(e.start) - 3 * 3600_000 && t < eventEnd(e).getTime() + 3 * 3600_000);
    };
    const tick = async () => {
      if (document.visibilityState === "visible") {
        try {
          const res = await fetch(feedUrl, { headers: { Accept: "application/vnd.github.raw+json" }, cache: "no-cache" });
          if (res.ok) {
            const data = normalize(JSON.parse(await res.text()));
            if (!stopped) {
              setLive(data);
              setFresh(true);
            }
          }
        } catch {
          // Network/JSON error: keep the last good state.
        }
      }
      if (!stopped) timer = setTimeout(tick, (near() ? liveFeed.pollSeconds : 300) * 1000);
    };
    tick();
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        clearTimeout(timer);
        tick();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  // Which session the page is about: the one the live file names while it is overridden,
  // otherwise the next session that hasn't finished.
  let event: OperationEvent | null;
  let status: EventStatus | null;
  const named = live.event ? events.find((e) => e.slug === live.event) ?? null : null;
  if (now === null) {
    event = named && live.status ? named : featuredCandidate();
    status = event ? live.status ?? event.statusOverride ?? "scheduled" : null;
  } else if (named && live.status) {
    event = named;
    status = live.status;
  } else {
    event = upcomingEvents(now)[0] ?? null;
    // Just after a session ends (within a day), keep showing it as concluded with the replay.
    if (!event && named && resolveStatus(named, now) === "completed" && now < eventEnd(named).getTime() + 24 * 3600_000) event = named;
    status = event ? resolveStatus(event, now) : null;
  }

  const videoId = youtubeId(live.youtube) ?? youtubeId(event?.livestreamUrl);

  return <Ctx.Provider value={{ now, event, status, live, videoId, fresh }}>{children}</Ctx.Provider>;
}

export function useLive() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useLive must be used inside <LiveProvider>");
  return v;
}

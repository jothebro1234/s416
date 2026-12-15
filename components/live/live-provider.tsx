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

export interface SessionOverride {
  title: string;
  kind: string;
  /** ISO 8601 UTC. */
  start: string;
  durationMinutes: number;
}

export interface LiveStatus {
  event?: string;
  status: EventStatus | null;
  youtube: string;
  protocol: ProtocolCode;
  updates: LiveUpdate[];
  /** Next-session details set from the staff console (overrides content/events.ts). */
  session: SessionOverride | null;
  links: { discord: string; robloxGroup: string };
  /** Uploaded image shown in the stream slot when there is no stream. */
  image: string;
  /** Players per department (by department slug), set by staff. Missing = not reported. */
  roster: Record<string, number>;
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
  links: { discord: string | null; robloxGroup: string | null };
  /** Apply a change locally right away (the staff console calls this after committing). */
  setLive: (next: LiveStatus) => void;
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
    session: normalizeSession(r.session),
    links: {
      discord: httpUrl(rec(r.links).discord),
      robloxGroup: httpUrl(rec(r.links).robloxGroup),
    },
    image: httpUrl(r.image),
    roster: Object.fromEntries(
      Object.entries(rec(r.roster))
        .map(([k, v]) => [k, Number(v)] as const)
        .filter(([, n]) => Number.isInteger(n) && n >= 0 && n < 100_000),
    ),
  };
}

const rec = (v: unknown) => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});
const httpUrl = (v: unknown) => (typeof v === "string" && /^https:\/\/\S+$/.test(v.trim()) ? v.trim() : "");

function normalizeSession(v: unknown): SessionOverride | null {
  const s = rec(v);
  if (typeof s.start !== "string" || Number.isNaN(Date.parse(s.start))) return null;
  const minutes = Number(s.durationMinutes);
  return {
    title: typeof s.title === "string" && s.title.trim() ? s.title.trim() : "Next session",
    kind: typeof s.kind === "string" && s.kind.trim() ? s.kind.trim() : "Scheduled Server Start-Up",
    start: new Date(s.start).toISOString(),
    durationMinutes: Number.isFinite(minutes) && minutes > 0 ? Math.min(minutes, 24 * 60) : 120,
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

  const { event, status } = resolveSession(live, now);
  const videoId = youtubeId(live.youtube) ?? youtubeId(event?.livestreamUrl);
  const links = { discord: live.links.discord || site.links.discord, robloxGroup: live.links.robloxGroup || site.links.robloxGroup };

  return <Ctx.Provider value={{ now, event, status, live, videoId, fresh, links, setLive }}>{children}</Ctx.Provider>;
}

/** Which session the page is about, and its state. */
function resolveSession(live: LiveStatus, now: number | null): { event: OperationEvent | null; status: EventStatus | null } {
  const named = live.event ? events.find((e) => e.slug === live.event) ?? null : null;

  // Session set from the staff console: it replaces the schedule in content/events.ts.
  if (live.session) {
    const base = named ?? events[0];
    const event: OperationEvent = { ...base, title: live.session.title, kind: live.session.kind, start: live.session.start, durationMinutes: live.session.durationMinutes, statusOverride: null };
    if (live.status) return { event, status: live.status };
    if (now === null) return { event, status: "scheduled" };
    const status = resolveStatus(event, now);
    if (status === "completed" && now > eventEnd(event).getTime() + 24 * 3600_000) return { event: null, status: null };
    return { event, status };
  }

  if (now === null) {
    const event = named && live.status ? named : featuredCandidate();
    return { event, status: event ? live.status ?? event.statusOverride ?? "scheduled" : null };
  }
  if (named && live.status) return { event: named, status: live.status };
  let event = upcomingEvents(now)[0] ?? null;
  // Just after a session ends (within a day), keep showing it as concluded with the replay.
  if (!event && named && resolveStatus(named, now) === "completed" && now < eventEnd(named).getTime() + 24 * 3600_000) event = named;
  return { event, status: event ? resolveStatus(event, now) : null };
}

export function useLive() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useLive must be used inside <LiveProvider>");
  return v;
}

"use client";
import Image from "next/image";
import { site } from "@/content/site";
import type { OperationEvent } from "@/content/events";
import { pad, splitDuration, utcParts } from "@/lib/time";
import { cn } from "@/lib/cn";
import { ArtImage } from "@/components/ui/art-image";
import { Action } from "@/components/ui/action";
import { Parallax } from "@/components/motion/parallax";
import { Dust } from "@/components/motion/dust";
import { LocalTime } from "@/components/events/local-time";
import { CalendarActions } from "@/components/events/calendar-actions";
import { useLive, type LiveUpdate } from "./live-provider";

/**
 * The top of the site. Before a session: a full-screen countdown.
 * Once it starts: the YouTube livestream with the live updates log beside it.
 */
export function SessionStage() {
  const { event, status } = useLive();
  if (!event || !status) return <NoSession />;
  if (status === "live" || status === "completed") return <Broadcast event={event} />;
  return (
    <>
      <CountdownStage event={event} cancelled={status === "cancelled"} />
      {status === "scheduled" && <BroadcastPreview event={event} />}
    </>
  );
}

/** Before the session: where the stream and the log will appear, with honest placeholders. */
function BroadcastPreview({ event }: { event: OperationEvent }) {
  const { videoId, live } = useLive();
  const u = utcParts(new Date(event.start));
  return (
    <section aria-labelledby="broadcast-title" className="relative bg-obsidian pb-[calc(var(--section-y)*0.6)] pt-12 md:pt-16">
      <div className="shell">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <h2 id="broadcast-title" className="title text-2xl text-bone">Broadcast</h2>
          <p className="meta text-bone/60">Goes live {u.weekday.slice(0, 3)} {u.day} {u.monthShort} · {u.time} UTC</p>
        </div>
        <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
          <div className="lg:col-span-8">
            {videoId ? (
              <Player event={event} videoId={videoId} isLive={false} />
            ) : (
              <Placeholder image={live.image || event.poster.src} alt={live.image ? "" : event.poster.alt} kicker="Livestream" text="The stream link hasn't been posted yet. It will play here when the session begins." />
            )}
          </div>
          <UpdatesLog updates={live.updates} isLive={false} preview className="lg:col-span-4" />
        </div>
      </div>
    </section>
  );
}

function Placeholder({ image, alt, kicker, text }: { image: string; alt: string; kicker: string; text: string }) {
  return (
    <div className="relative aspect-[4/3] overflow-hidden border border-white/10 bg-obsidian sm:aspect-video">
      <Image src={image} alt={alt} fill sizes="(min-width:1024px) 66vw, 100vw" className="object-cover opacity-45" unoptimized={image.startsWith("http")} />
      <div className="absolute inset-0 flex items-end bg-gradient-to-t from-obsidian/95 via-obsidian/40 to-transparent p-5 md:p-8">
        <div>
          <p className="meta flex items-center gap-2 text-red-hot">
            <span aria-hidden="true" className="inline-block h-2 w-2 border border-red-hot" /> {kicker}
          </p>
          <p className="mt-2 max-w-md text-bone/80">{text}</p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ backdrop */

function Backdrop({ event, dim = false }: { event: OperationEvent; dim?: boolean }) {
  const t = event.theme;
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10" style={{ background: t.base }}>
      <Parallax className="absolute inset-0" pointer={12}>
        <ArtImage wide={t.heroImage} tall={t.heroImageTall} tallSize={[1170, 1950]} alt="" priority quality={82} className={cn("img-cover object-[50%_45%]", dim && "opacity-40")} />
      </Parallax>
      <div className="fog">
        <div className="fog__layer" />
        <div className="fog__layer fog__layer--2" />
      </div>
      <Dust className="absolute inset-0 h-full w-full" density={50} />
      <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${t.base}e6 0%, ${t.base}55 22%, ${t.base}33 45%, ${t.base}ee 80%, ${t.base} 100%)` }} />
      <div className="stage__flash absolute inset-0" />
      <div className="grain absolute inset-0" />
    </div>
  );
}

/* ------------------------------------------------------------------ countdown */

function Digits({ value }: { value: string }) {
  return (
    <span className="cd__digits">
      {value.split("").map((ch, i) => (
        <span key={i} className="cd__digit">
          <span key={ch} className="cd__glyph">{ch}</span>
        </span>
      ))}
    </span>
  );
}

function CountdownStage({ event, cancelled }: { event: OperationEvent; cancelled: boolean }) {
  const { now, links } = useLive();
  const start = Date.parse(event.start);
  const left = now === null ? null : Math.max(0, start - now);
  const t = splitDuration(left ?? 0);
  const groups: [string, string][] = [
    [left === null ? "--" : pad(t.d), t.d === 1 ? "Day" : "Days"],
    [left === null ? "--" : pad(t.h), "Hours"],
    [left === null ? "--" : pad(t.m), "Minutes"],
    [left === null ? "--" : pad(t.s), "Seconds"],
  ];
  const final = left !== null && left < 60_000;
  const imminent = left !== null && left < 3600_000;
  const u = utcParts(new Date(event.start));
  // The bar under the digits drains across the final 7 days.
  const progress = left === null ? 0 : 1 - Math.min(1, left / (7 * 86_400_000));

  return (
    <section
      id="next"
      aria-labelledby="next-title"
      className={cn("stage relative isolate flex min-h-[100svh] flex-col overflow-hidden pt-[var(--header-h)] text-bone", final && "is-final", imminent && "is-imminent")}
      style={{ ["--event-accent" as string]: event.theme.accent, ["--event-signal" as string]: event.theme.signal }}
    >
      <Backdrop event={event} />

      <div className="shell hero-rise flex flex-1 flex-col justify-end pb-10 pt-16 md:pb-14">
        <p className="label mb-5 md:mb-7">
          <span>{cancelled ? "Session cancelled" : "Next session"}</span>
          <span aria-hidden="true" className="hidden text-bone/30 sm:inline">/</span>
          <span className="hidden sm:inline">{event.kind}{event.livestream ? " · Livestreamed" : ""}</span>
        </p>

        <h1 id="next-title" className="stage__title display">
          {event.title}
        </h1>

        {cancelled ? (
          <p className="lede mt-8 max-w-[44ch]">This session will not take place. A new date will be announced in the Discord.</p>
        ) : (
          <div className="mt-8 md:mt-12">
            <div
              className="cd"
              role="timer"
              aria-live="off"
              aria-label={left === null ? `Begins ${u.weekday} ${u.day} ${u.month} ${u.year}, ${u.time} UTC` : `Begins in ${t.d} days, ${t.h} hours and ${t.m} minutes`}
            >
              {groups.map(([v, label], i) => (
                <div key={label} className={cn("cd__group", i === 0 && t.d === 0 && left !== null && "is-zero")}>
                  <Digits value={v} />
                  <span className="cd__unit meta" aria-hidden="true">{label}</span>
                </div>
              ))}
            </div>
            <div className="cd__bar mt-6" aria-hidden="true">
              <span style={{ transform: `scaleX(${progress})` }} />
              <i key={t.s} />
            </div>
          </div>
        )}

        <div className="mt-8 grid gap-8 border-t border-white/15 pt-6 md:mt-10 lg:grid-cols-12 lg:items-end lg:gap-10">
          <LocalTime iso={event.start} className="lg:col-span-6" />
          <div className="flex flex-wrap items-center gap-3 lg:col-span-6 lg:justify-end">
            {!cancelled && <CalendarActions event={event} />}
            <Action href={links.discord} variant="ghost" pendingLabel="Invite coming soon">Discord</Action>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ live / replay */

function Broadcast({ event }: { event: OperationEvent }) {
  const { now, status, videoId, live } = useLive();
  const isLive = status === "live";
  const elapsed = now === null || now < Date.parse(event.start) ? null : splitDuration(now - Date.parse(event.start));
  const protocol = site.protocols.find((p) => p.code === live.protocol) ?? site.protocols[0];

  return (
    <section
      id="next"
      aria-labelledby="live-title"
      className="stage relative isolate overflow-hidden pb-14 pt-[calc(var(--header-h)+1.5rem)] text-bone md:pb-20 md:pt-[calc(var(--header-h)+2.5rem)]"
      style={{ ["--event-accent" as string]: event.theme.accent, ["--event-signal" as string]: event.theme.signal }}
    >
      <Backdrop event={event} dim />

      <div className="shell">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 md:mb-7">
          <div>
            <p className="meta flex items-center gap-3">
              {isLive ? (
                <span className="flex items-center gap-2 text-red-hot">
                  <span className="live-dot" aria-hidden="true" /> Live now
                </span>
              ) : (
                <span className="text-bone/70">Session concluded</span>
              )}
              <span className="hidden text-bone/50 sm:inline">{event.kind}</span>
            </p>
            <h1 id="live-title" className="display mt-2 text-[clamp(3rem,8vw,7.5rem)] leading-[0.85]">{event.title}</h1>
          </div>
          <dl className="meta flex flex-wrap gap-x-8 gap-y-2 text-bone/60">
            {isLive && elapsed && (
              <div>
                <dt className="sr-only">Elapsed</dt>
                <dd className="tabular text-bone">{elapsed.h > 0 ? `${elapsed.h}:${pad(elapsed.m)}:${pad(elapsed.s)}` : `${pad(elapsed.m)}:${pad(elapsed.s)}`} elapsed</dd>
              </div>
            )}
            <div className="flex items-center gap-2">
              <dt>Facility</dt>
              <dd className="flex items-center gap-2 text-bone">
                <span aria-hidden="true" className="h-2.5 w-2.5" style={{ background: protocol.color, boxShadow: `0 0 12px ${protocol.color}` }} />
                Code {protocol.code} · {protocol.name}
              </dd>
            </div>
          </dl>
        </div>

        <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
          <div className="lg:col-span-8">
            <Player event={event} videoId={videoId} isLive={isLive} />
          </div>
          <UpdatesLog updates={live.updates} isLive={isLive} className="lg:col-span-4" />
        </div>
      </div>
    </section>
  );
}

function Player({ event, videoId, isLive }: { event: OperationEvent; videoId: string | null; isLive: boolean }) {
  const { live } = useLive();
  if (!videoId) {
    return (
      <Placeholder
        image={live.image || event.poster.src}
        alt={live.image ? "" : event.poster.alt}
        kicker={isLive ? "Stream starting" : "No recording"}
        text={isLive ? "The broadcast will appear here as soon as it is online. Updates are posted in the log." : "There is no recording of this session."}
      />
    );
  }
  const params = new URLSearchParams({ autoplay: isLive ? "1" : "0", mute: "1", rel: "0", modestbranding: "1", playsinline: "1" });
  return (
    <div className="relative aspect-video overflow-hidden border border-white/10 bg-black">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${videoId}?${params}`}
        title={`${event.title} ${isLive ? "livestream" : "replay"} on YouTube`}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className="absolute inset-0 h-full w-full"
      />
      <a
        href={`https://www.youtube.com/watch?v=${videoId}`}
        target="_blank"
        rel="noopener noreferrer"
        className="meta absolute right-0 top-full mt-2 text-bone/60 hover:text-bone"
      >
        Open on YouTube<span className="sr-only"> (opens in a new tab)</span>
      </a>
    </div>
  );
}

const clock = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" });

function UpdatesLog({ updates, isLive, preview, className }: { updates: LiveUpdate[]; isLive: boolean; preview?: boolean; className?: string }) {
  return (
    <aside aria-labelledby="log-title" className={cn("log flex min-h-[18rem] flex-col border border-white/10 bg-obsidian/80 backdrop-blur-sm max-lg:mt-8 lg:aspect-auto", className)}>
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <h2 id="log-title" className="title text-lg">Live updates</h2>
        <span className="meta text-bone/50">{isLive ? "Auto-refreshing" : preview ? "Opens at start-up" : "Session log"}</span>
      </div>
      {updates.length ? (
        <ol className="log__list flex-1 overflow-y-auto" aria-live="polite" aria-relevant="additions">
          {updates.map((u) => (
            <li key={u.time + u.text} className={cn("log__item border-b border-white/[0.07] px-5 py-4", u.type === "alert" && "is-alert", u.type === "protocol" && "is-protocol")}>
              <time dateTime={u.time} className="meta tabular text-bone/50" suppressHydrationWarning>
                {clock.format(new Date(u.time))}
              </time>
              <p className="mt-1.5 text-[0.95rem] leading-relaxed text-bone/90">{u.text}</p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="flex flex-1 items-center px-5 py-10 text-bone/55">
          {isLive || preview ? "Updates from staff will appear here during the session." : "No updates were posted for this session."}
        </p>
      )}
    </aside>
  );
}

function DiscordAction() {
  const { links } = useLive();
  return <Action href={links.discord} pendingLabel="Invite coming soon">Join the Discord</Action>;
}

/* ------------------------------------------------------------------ nothing scheduled */

function NoSession() {
  return (
    <section id="next" aria-labelledby="none-title" className="stage relative isolate flex min-h-[88svh] flex-col overflow-hidden bg-obsidian pt-[var(--header-h)] text-bone">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <Image src="/images/env/corridor.jpg" alt="" fill preload sizes="100vw" className="object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/60 to-obsidian/30" />
        <div className="grain absolute inset-0" />
      </div>
      <div className="shell hero-rise flex flex-1 flex-col justify-end pb-14">
        <p className="label mb-6">Next session</p>
        <h1 id="none-title" className="display display-xl">No session <br /><span className="text-bone/40">scheduled.</span></h1>
        <p className="lede mt-8 max-w-[44ch]">The next server start-up will be announced in the Discord and counted down here.</p>
        <div className="mt-10"><DiscordAction /></div>
      </div>
    </section>
  );
}

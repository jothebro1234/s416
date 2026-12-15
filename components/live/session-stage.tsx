"use client";
import Image from "next/image";
import { site } from "@/content/site";
import { events, type OperationEvent } from "@/content/events";
import { utcParts } from "@/lib/time";
import { cn } from "@/lib/cn";
import { ArtImage } from "@/components/ui/art-image";
import { Dust } from "@/components/motion/dust";
import { useLive, type LiveUpdate } from "./live-provider";

type Status = ReturnType<typeof useLive>["status"];

/**
 * The broadcast screen: facility status along its top edge, the YouTube stream (or a
 * placeholder) filling it, and the live updates log alongside.
 */
export function Broadcast() {
  const { event, status, videoId, live } = useLive();
  const shown = event ?? events[0];
  const isLive = status === "live";
  const protocol = site.protocols.find((p) => p.code === live.protocol) ?? site.protocols[0];

  return (
    <section
      id="broadcast"
      aria-labelledby="broadcast-title"
      className="relative isolate overflow-hidden pb-12 pt-[calc(var(--top-h)+1.25rem)] md:pb-16 md:pt-[calc(var(--top-h)+2rem)]"
      style={{ ["--event-accent" as string]: shown.theme.accent, background: shown.theme.base }}
    >
      {/* environment behind the screen */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <ArtImage wide={shown.theme.heroImage} tall={shown.theme.heroImageTall} tallSize={[1170, 1950]} alt="" priority quality={75} className="img-cover object-[50%_45%] opacity-35" />
        <Dust className="absolute inset-0 h-full w-full" density={35} />
        <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${shown.theme.base}cc 0%, ${shown.theme.base}66 40%, ${shown.theme.base} 100%)` }} />
        <div className="grain absolute inset-0" />
      </div>

      <div className="mx-auto w-full max-w-[120rem] px-[clamp(0.75rem,2vw,2.5rem)]">
        <h1 id="broadcast-title" className="sr-only">
          {site.fullName} — {shown.title} broadcast
        </h1>

        <div className="screen" style={{ ["--code" as string]: protocol.color }}>
          {/* top layer: facility status */}
          <div className="screen__status" aria-live="polite">
            <div className="flex min-w-0 items-center gap-3">
              <span aria-hidden="true" className="protocols__lamp shrink-0" />
              <span className="meta shrink-0 text-bone/60 max-sm:hidden">Site status</span>
              <span className="display shrink-0 text-[1.35rem] leading-none text-bone md:text-[1.6rem]">
                Code <span style={{ color: protocol.code === "Black" ? "#9a9a9a" : protocol.color }}>{protocol.code}</span>
              </span>
              <span className="title shrink-0 text-bone/85 max-sm:hidden">{protocol.name}</span>
              <span className="truncate text-sm text-bone/55 max-xl:hidden">{protocol.summary}</span>
            </div>
            <ol className="flex shrink-0 items-center gap-1" aria-label="Facility codes">
              {site.protocols.map((p) => (
                <li
                  key={p.code}
                  title={`Code ${p.code} — ${p.name}`}
                  aria-current={p.code === protocol.code ? "true" : undefined}
                  className={cn("screen__chip", p.code === protocol.code && "is-on")}
                  style={{ ["--c" as string]: p.color }}
                >
                  <span className="sr-only">Code {p.code}{p.code === protocol.code ? " (in effect)" : ""}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="grid lg:grid-cols-[minmax(0,1fr)_22rem] 2xl:grid-cols-[minmax(0,1fr)_26rem]">
            <div className="relative min-w-0">
              {videoId && status !== "cancelled" ? <Player title={shown.title} videoId={videoId} isLive={isLive} /> : <Placeholder event={shown} status={status} />}
            </div>
            <UpdatesLog updates={live.updates} status={status} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Player({ title, videoId, isLive }: { title: string; videoId: string; isLive: boolean }) {
  const params = new URLSearchParams({ autoplay: isLive ? "1" : "0", mute: "1", rel: "0", modestbranding: "1", playsinline: "1" });
  return (
    <div className="relative aspect-video bg-black">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${videoId}?${params}`}
        title={`${title} ${isLive ? "livestream" : "broadcast"} on YouTube`}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className="absolute inset-0 h-full w-full"
      />
    </div>
  );
}

function Placeholder({ event, status }: { event: OperationEvent; status: Status }) {
  const { live } = useLive();
  const u = utcParts(new Date(event.start));
  const image = live.image || event.poster.src;
  const copy =
    status === "live"
      ? { kicker: "Stream starting", text: "The broadcast will appear here as soon as it is online. Follow the live log in the meantime." }
      : status === "completed"
        ? { kicker: "No recording", text: "There is no recording of this session." }
        : status === "cancelled"
          ? { kicker: "Cancelled", text: "This session will not take place. A new date will be announced in the Discord." }
          : status === "scheduled"
            ? { kicker: "Livestream", text: `${event.title} broadcasts here — ${u.weekday} ${u.day} ${u.month}, ${u.time} UTC.` }
            : { kicker: "Off air", text: "No session is scheduled. The next broadcast will appear here." };
  return (
    <div className="relative aspect-[4/3] overflow-hidden bg-obsidian sm:aspect-video">
      <Image src={image} alt={live.image ? "" : event.poster.alt} fill sizes="(min-width:1024px) 75vw, 100vw" className="object-cover opacity-50" unoptimized={image.startsWith("http")} preload />
      <div className="screen__scan absolute inset-0" aria-hidden="true" />
      <div className="absolute inset-0 flex items-end bg-gradient-to-t from-obsidian/95 via-obsidian/35 to-transparent p-5 md:p-10">
        <div>
          <p className="meta flex items-center gap-2 text-red-hot">
            <span aria-hidden="true" className={cn("inline-block h-2 w-2", status === "live" ? "live-dot" : "border border-red-hot")} /> {copy.kicker}
          </p>
          <p className="mt-3 max-w-xl text-lg text-bone/85 md:text-xl">{copy.text}</p>
        </div>
      </div>
    </div>
  );
}

const clock = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" });

function UpdatesLog({ updates, status }: { updates: LiveUpdate[]; status: Status }) {
  const isLive = status === "live";
  return (
    <aside aria-labelledby="log-title" className="log flex min-h-[9rem] flex-col sm:min-h-[16rem] border-white/10 bg-obsidian/85 max-lg:border-t lg:border-l">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
        <h2 id="log-title" className="title text-base">Live updates</h2>
        <span className="meta flex items-center gap-2 text-bone/50">
          {isLive && <span className="live-dot" aria-hidden="true" />}
          {isLive ? "Live" : status === "scheduled" ? "Opens at start-up" : "Session log"}
        </span>
      </div>
      {updates.length ? (
        <ol className="log__list flex-1 overflow-y-auto" aria-live="polite" aria-relevant="additions">
          {updates.map((u) => (
            <li key={u.time + u.text} className={cn("log__item border-b border-white/[0.07] px-5 py-3.5", u.type === "alert" && "is-alert", u.type === "protocol" && "is-protocol")}>
              <time dateTime={u.time} className="meta tabular text-bone/50" suppressHydrationWarning>
                {clock.format(new Date(u.time))}
              </time>
              <p className="mt-1 text-[0.92rem] leading-relaxed text-bone/90">{u.text}</p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="flex flex-1 items-center px-5 py-6 text-sm text-bone/50 sm:py-10">
          {status === "completed" ? "No updates were posted for this session." : "Updates from staff will appear here during the session."}
        </p>
      )}
    </aside>
  );
}

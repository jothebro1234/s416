"use client";
import Image from "next/image";
import Link from "next/link";
import type { OperationEvent } from "@/content/events";
import { site } from "@/content/site";
import { useNow } from "@/lib/use-now";
import { upcomingEvents } from "@/lib/events";
import { utcParts } from "@/lib/time";
import { Action } from "@/components/ui/action";
import { Countdown } from "@/components/events/countdown";
import { EventStatus } from "@/components/events/status";
import { LocalTime } from "@/components/events/local-time";
import { CalendarActions } from "@/components/events/calendar-actions";
import { Tilt } from "@/components/motion/tilt";
import { Reveal } from "@/components/motion/reveal";

/**
 * The homepage's event slot. Shows whichever operation is next; when nothing is
 * scheduled it becomes an intentional pointer to Discord announcements.
 */
export function UpcomingOperation({ fallback }: { fallback: OperationEvent | null }) {
  const now = useNow();
  const event = now === null ? fallback : upcomingEvents(now)[0] ?? null;

  return (
    <section id="operations" aria-labelledby="ops-title" className="relative isolate overflow-hidden bg-obsidian py-[var(--section-y)]">
      {event && (
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <Image src={event.theme.heroImage} alt="" fill sizes="100vw" className="object-cover opacity-[0.28] [mask-image:linear-gradient(180deg,transparent_0%,black_30%,black_70%,transparent_100%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,#090a0b_0%,rgba(9,10,11,0.9)_42%,rgba(9,10,11,0.55)_100%)]" />
        </div>
      )}

      <Reveal className="shell">
        <div className="mb-8 flex items-end justify-between gap-6 md:mb-10" data-reveal>
          <h2 id="ops-title" className="label">Upcoming operation</h2>
          {event && <EventStatus event={event} className="text-bone/80" />}
        </div>
        <div className="seam mb-12 md:mb-16" data-reveal="line" />

        {event ? <Featured event={event} /> : <Empty />}
      </Reveal>
    </section>
  );
}

function Featured({ event }: { event: OperationEvent }) {
  const u = utcParts(new Date(event.start));
  return (
    <div className="grid gap-y-14 lg:grid-cols-12 lg:gap-x-10">
      <div className="lg:col-span-5">
        <div className="flex items-start gap-5" data-reveal style={{ ["--i" as string]: 1 }}>
          <span className="display tabular text-[clamp(7.5rem,15vw,13.5rem)] leading-[0.74] text-bone">{u.day}</span>
          <span className="flex flex-col gap-1.5 pt-1">
            <span className="title text-2xl text-bone">{u.monthShort}</span>
            <span className="meta-l text-muted">{u.weekday}</span>
            <span className="meta-l text-muted">{u.year}</span>
            <span className="meta-l mt-2 text-red-hot">{u.time} UTC</span>
          </span>
        </div>

        <div className="mt-12" data-reveal style={{ ["--i" as string]: 2 }}>
          <p className="meta mb-3 text-muted">{event.kind}{event.livestream ? " · Livestreamed" : ""}</p>
          <h3 className="display display-l text-bone">
            <Link href={`/operations/${event.slug}`} className="transition-colors hover:text-red-hot">{event.title}</Link>
          </h3>
          <p className="prose-body mt-5 max-w-md">{event.summary}</p>
        </div>

        <div className="mt-12 border-t border-white/12 pt-6" data-reveal style={{ ["--i" as string]: 3 }}>
          <p className="meta mb-3 text-muted">Begins in</p>
          <Countdown event={event} size="m" className="text-bone" />
        </div>
        <div className="mt-8 border-t border-white/12 pt-6 text-bone" data-reveal style={{ ["--i" as string]: 4 }}>
          <LocalTime iso={event.start} />
        </div>
      </div>

      <div className="lg:col-span-7 lg:col-start-6">
        <div data-reveal="seam" style={{ ["--i" as string]: 2 }} className="lg:-mr-[var(--gutter)]">
          <Tilt>
            <Link href={`/operations/${event.slug}`} className="block" aria-label={`View ${event.title} event`}>
              <Image
                src={event.poster.src}
                alt={event.poster.alt}
                width={event.poster.width}
                height={event.poster.height}
                sizes="(min-width: 1024px) 60vw, 100vw"
                className="h-auto w-full shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)]"
              />
            </Link>
          </Tilt>
        </div>

        <ol className="mt-10 grid gap-x-10 sm:grid-cols-2" data-reveal style={{ ["--i" as string]: 3 }}>
          {event.details.map((d, i) => (
            <li key={d} className="flex gap-4 border-t border-white/12 py-4 text-sm text-bone/80">
              <span className="meta tabular pt-0.5 text-red-hot">{String(i + 1).padStart(2, "0")}</span>
              <span>{d}</span>
            </li>
          ))}
        </ol>

        <div className="mt-10 grid gap-3 sm:grid-cols-3" data-reveal style={{ ["--i" as string]: 4 }}>
          <Action href={`/operations/${event.slug}`}>View event</Action>
          <CalendarActions event={event} />
          {site.links.discord ? (
            <Action href={site.links.discord} variant="ghost">Join Discord</Action>
          ) : (
            <span className="pending flex min-h-[3.25rem] items-center px-1 text-bone">Discord invite coming soon</span>
          )}
        </div>
      </div>
    </div>
  );
}

function Empty() {
  return (
    <div className="grid gap-10 lg:grid-cols-12" data-reveal style={{ ["--i" as string]: 1 }}>
      <p className="display display-l text-bone/30 lg:col-span-7">No operations scheduled.</p>
      <div className="lg:col-span-4 lg:col-start-9">
        <p className="prose-body mb-8">
          Server start-ups are announced in the Discord first. Past sessions remain on the operations board.
        </p>
        <div className="flex flex-col gap-3">
          <Action href={site.links.discord} pendingLabel="Invite coming soon">Join the Discord</Action>
          <Action href="/operations" variant="line">Operations board</Action>
        </div>
      </div>
    </div>
  );
}

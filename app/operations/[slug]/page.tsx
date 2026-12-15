import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { events, getEvent } from "@/content/events";
import { site } from "@/content/site";
import { utcParts } from "@/lib/time";
import { ArtImage } from "@/components/ui/art-image";
import { Action } from "@/components/ui/action";
import { Reveal } from "@/components/motion/reveal";
import { Parallax } from "@/components/motion/parallax";
import { Dust } from "@/components/motion/dust";
import { Tilt } from "@/components/motion/tilt";
import { EventState } from "@/components/events/event-state";
import { EventStatus } from "@/components/events/status";
import { LocalTime } from "@/components/events/local-time";
import { CalendarActions } from "@/components/events/calendar-actions";
import { ShareButton } from "@/components/events/share-button";

export function generateStaticParams() {
  return events.map((e) => ({ slug: e.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const e = getEvent((await params).slug);
  if (!e) return {};
  const u = utcParts(new Date(e.start));
  const description = `${e.kind} · ${u.weekday} ${u.day} ${u.month} ${u.year}, ${u.time} UTC. ${e.summary}`;
  const og = e.ogImage ?? e.poster.src;
  return {
    title: `${e.title} — ${e.kind}`,
    description,
    openGraph: { type: "website", title: `${e.title} · ${site.fullName}`, description, images: [{ url: og, width: e.poster.width, height: e.poster.height, alt: e.poster.alt }] },
    twitter: { card: "summary_large_image", images: [og] },
  };
}

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const e = getEvent((await params).slug);
  if (!e) notFound();
  const u = utcParts(new Date(e.start));
  const t = e.theme;

  return (
    <div className="event relative" style={{ ["--accent" as string]: t.accent, ["--event-accent" as string]: t.accent, ["--event-signal" as string]: t.signal, background: t.base }}>
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <filter id="water" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.09" numOctaves="2" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="14" />
        </filter>
      </svg>
      {/* --------------------------------------------------------- opening */}
      <section aria-labelledby="event-title" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden pt-[var(--header-h)]">
        <div className="absolute inset-0 -z-10">
          <Parallax className="absolute inset-0" pointer={10}>
            <ArtImage wide={t.heroImage} tall={t.heroImageTall} tallSize={[1170, 1950]} alt={t.heroAlt} priority quality={82} className="img-cover object-[50%_45%]" />
          </Parallax>
          <Dust className="absolute inset-0 h-full w-full" density={50} />
          <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${t.base}cc 0%, transparent 28%, transparent 48%, ${t.base}e6 78%, ${t.base} 100%)` }} />
          <div className="grain absolute inset-0" />
        </div>

        <div className="shell flex flex-1 flex-col justify-end pb-10 md:pb-14">
          <nav aria-label="Breadcrumb" className="meta mb-auto flex items-center gap-3 pt-8 text-bone/60">
            <Link href="/operations" className="hover:text-bone">Operations</Link>
            <span aria-hidden="true">/</span>
            <span className="text-bone">{e.title}</span>
          </nav>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 motion-safe:animate-[rise_1000ms_var(--ease-out-expo)_100ms_both]">
            <EventStatus event={e} className="text-bone" />
            <span className="meta text-bone/60">{e.kind}{e.livestream ? " · Livestreamed" : ""}</span>
          </div>
          <h1 id="event-title" className="event-title display relative mt-4 text-bone">
            <span className="block motion-safe:animate-[rise_1200ms_var(--ease-out-expo)_180ms_both]">{e.title}</span>
            <span aria-hidden="true" className="event-title__reflection">{e.title}</span>
          </h1>

          <div className="mt-2 grid gap-y-10 border-t border-white/15 pt-8 text-bone md:mt-6 lg:grid-cols-12 lg:gap-x-10">
            <div className="lg:col-span-7"><EventState event={e} /></div>
            <div className="lg:col-span-5"><LocalTime iso={e.start} /></div>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------- actions */}
      <section aria-label="Event actions" className="border-y border-white/10">
        <div className="shell grid gap-3 py-6 sm:grid-cols-2 lg:grid-cols-4">
          <CalendarActions event={e} />
          <ShareButton path={`/operations/${e.slug}`} title={`${e.title} · ${site.fullName}`} />
          {site.links.discord ? <Action href={site.links.discord} variant="ghost">Join the Discord</Action> : <span className="pending flex min-h-[3.25rem] items-center text-bone">Discord invite coming soon</span>}
          {e.robloxSessionUrl ? <Action href={e.robloxSessionUrl}>Join the session</Action> : site.links.robloxExperience ? <Action href={site.links.robloxExperience}>Open on Roblox</Action> : <span className="pending flex min-h-[3.25rem] items-center text-bone">Session link shared at start-up</span>}
        </div>
      </section>

      {/* --------------------------------------------------------- briefing */}
      <section aria-labelledby="briefing-title" className="py-[var(--section-y)]">
        <Reveal className="shell grid gap-y-16 lg:grid-cols-12 lg:gap-x-10">
          <div className="lg:col-span-5">
            <p className="label mb-6" data-reveal>Briefing</p>
            <h2 id="briefing-title" className="display display-l text-bone" data-reveal style={{ ["--i" as string]: 1 }}>
              {e.map} <span className="block text-[color:var(--event-accent)]">map debut.</span>
            </h2>
            <p className="lede mt-8 max-w-[40ch]" data-reveal style={{ ["--i" as string]: 2 }}>{e.summary}</p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <ol className="border-t border-white/12">
              {e.details.map((d, i) => (
                <li key={d} className="flex gap-6 border-b border-white/12 py-6 text-lg text-bone/90" data-reveal style={{ ["--i" as string]: i }}>
                  <span className="meta tabular pt-1.5 text-[color:var(--event-accent)]">{String(i + 1).padStart(2, "0")}</span>
                  {d}
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </section>

      {/* --------------------------------------------------------- artwork */}
      <section aria-label="Event poster" className="pb-[var(--section-y)]">
        <Reveal className="shell">
          <div data-reveal="seam">
            <Tilt max={2}>
              <Image src={e.poster.src} alt={e.poster.alt} width={e.poster.width} height={e.poster.height} sizes="(min-width: 1280px) 1200px, 100vw" className="h-auto w-full" />
            </Tilt>
          </div>
          <p className="meta mt-4 text-bone/50" data-reveal>Official event poster</p>
        </Reveal>
      </section>

      {/* --------------------------------------------------------- session file */}
      <section aria-labelledby="session-title" className="border-t border-white/10 py-[var(--section-y)]">
        <Reveal className="shell grid gap-y-16 lg:grid-cols-12 lg:gap-x-10">
          <div className="lg:col-span-5">
            <p className="label mb-6" data-reveal>Session file</p>
            <h2 id="session-title" className="display display-m text-bone" data-reveal style={{ ["--i" as string]: 1 }}>Participation requirements</h2>
            <ol className="mt-10 space-y-5">
              {e.requirements.map((r, i) => (
                <li key={r} className="flex gap-5 text-bone/80" data-reveal style={{ ["--i" as string]: i + 2 }}>
                  <span aria-hidden="true" className="mt-2.5 h-2 w-2 shrink-0 bg-[color:var(--event-signal)]" />
                  <span>
                    {r.includes("Code of Ethics") ? (
                      <>Follow the <Link href="/guidelines/code-of-ethics" className="underline decoration-white/30 underline-offset-2 hover:text-bone">Site-416 Code of Ethics</Link> for the duration of the session.</>
                    ) : r}
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <dl className="grid self-start border-t border-white/12 sm:grid-cols-2 lg:col-span-6 lg:col-start-7" data-reveal style={{ ["--i" as string]: 2 }}>
            {[
              ["Event", e.kind],
              ["Map", e.map],
              ["Date", `${u.weekday}, ${u.day} ${u.month} ${u.year}`],
              ["Start", `${u.time} UTC`],
              ["Planned length", `About ${Math.round(e.durationMinutes / 60)} hours`],
              ["Format", e.livestream ? "Livestreamed" : "In-game only"],
            ].map(([k, v]) => (
              <div key={k} className="border-b border-white/12 py-5 sm:pr-6">
                <dt className="meta text-muted">{k}</dt>
                <dd className="mt-2 text-bone">{v}</dd>
              </div>
            ))}
            <div className="border-b border-white/12 py-5 sm:col-span-2">
              <dt className="meta text-muted">Livestream</dt>
              <dd className="mt-2">
                <Action href={e.livestreamUrl} variant="line" className="text-bone" pendingLabel="The stream link will be announced in the Discord">Watch the livestream</Action>
              </dd>
            </div>
          </dl>
        </Reveal>
      </section>

      <div className="shell border-t border-white/10 py-10">
        <Action href="/operations" variant="line" className="text-bone">All operations</Action>
      </div>
    </div>
  );
}

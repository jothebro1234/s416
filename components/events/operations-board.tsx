"use client";
import Link from "next/link";
import Image from "next/image";
import { events, type OperationEvent } from "@/content/events";
import { site } from "@/content/site";
import { useNow } from "@/lib/use-now";
import { resolveStatus, statusLabel } from "@/lib/events";
import { utcParts } from "@/lib/time";
import { LocalTime } from "./local-time";
import { Action } from "@/components/ui/action";
import { ArrowRight } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

export function OperationsBoard() {
  const now = useNow();
  const sorted = [...events].sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
  const status = (e: OperationEvent) => (now === null ? e.statusOverride ?? "scheduled" : resolveStatus(e, now));
  const upcoming = sorted.filter((e) => ["scheduled", "live"].includes(status(e)));
  const previous = sorted.filter((e) => ["completed", "cancelled"].includes(status(e))).reverse();

  return (
    <div className="space-y-28">
      <section aria-labelledby="upcoming-title">
        <div className="mb-8 flex items-end justify-between gap-6">
          <h2 id="upcoming-title" className="title text-2xl text-bone">Upcoming</h2>
          <span className="meta tabular text-muted">{now === null ? "" : `${upcoming.length} scheduled`}</span>
        </div>
        {upcoming.length ? (
          <ul className="border-t border-white/12">{upcoming.map((e) => <Row key={e.slug} e={e} s={status(e)} />)}</ul>
        ) : (
          <div className="border-y border-white/12 py-14">
            <p className="display display-m text-bone/35">No operations scheduled.</p>
            <p className="prose-body mt-4 max-w-md">New server start-ups are announced in the Discord first.</p>
            <div className="mt-8"><Action href={site.links.discord} pendingLabel="Invite coming soon">Join the Discord</Action></div>
          </div>
        )}
      </section>

      <section aria-labelledby="previous-title">
        <div className="mb-8 flex items-end justify-between gap-6">
          <h2 id="previous-title" className="title text-2xl text-bone">Previous sessions</h2>
          <Link href="/archive" className="meta text-muted hover:text-bone">Community archive</Link>
        </div>
        {previous.length ? (
          <ul className="border-t border-white/12">{previous.map((e) => <Row key={e.slug} e={e} s={status(e)} past />)}</ul>
        ) : (
          <p className="border-y border-white/12 py-10 text-bone/50">Completed operations are filed here automatically after each session.</p>
        )}
      </section>
    </div>
  );
}

function Row({ e, s, past }: { e: OperationEvent; s: ReturnType<typeof resolveStatus>; past?: boolean }) {
  const u = utcParts(new Date(e.start));
  return (
    <li className="border-b border-white/12">
      <Link href={`/operations/${e.slug}`} className="group grid grid-cols-[auto_1fr_auto] items-center gap-x-6 gap-y-3 py-7 md:grid-cols-[7rem_auto_1fr_auto_auto] md:gap-x-10">
        <span className={cn("display tabular text-[3.5rem] leading-[0.8]", past ? "text-bone/40" : "text-bone")}>
          {u.day}
          <span className="meta mt-2 block text-muted">{u.monthShort} {u.year}</span>
        </span>
        <span className="relative hidden h-20 w-36 overflow-hidden md:block">
          <Image src={e.theme.heroImage} alt="" fill sizes="144px" className={cn("object-cover transition-transform duration-700 group-hover:scale-105", past && "grayscale")} />
        </span>
        <span>
          <span className={cn("display block text-[clamp(2rem,3.6vw,3rem)] transition-colors group-hover:text-red-hot", s === "cancelled" ? "text-bone/40 line-through decoration-2" : "text-bone")}>{e.title}</span>
          <span className="meta mt-2 block text-muted">{e.kind}{e.livestream ? " · Livestreamed" : ""}</span>
        </span>
        <span className="col-span-2 col-start-2 text-sm text-bone/70 md:col-span-1 md:col-start-auto">
          <LocalTime iso={e.start} layout="inline" />
        </span>
        <span className="col-start-3 row-start-1 flex items-center gap-6 md:col-start-auto md:row-start-auto">
          <span className={cn("meta hidden sm:inline", s === "live" ? "text-red-hot" : "text-muted")}>{statusLabel[s]}</span>
          <ArrowRight className="text-bone/50 transition-transform group-hover:translate-x-1 group-hover:text-bone" />
        </span>
      </Link>
    </li>
  );
}

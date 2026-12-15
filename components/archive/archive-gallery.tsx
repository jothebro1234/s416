"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { archive, archiveTypes, type ArchiveEntry, type ArchiveType } from "@/content/archive";
import { events } from "@/content/events";
import { site } from "@/content/site";
import { useNow } from "@/lib/use-now";
import { resolveStatus } from "@/lib/events";
import { utcParts } from "@/lib/time";
import { Action } from "@/components/ui/action";
import { ArrowRight, Close, Play } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

type Filter = "all" | ArchiveType;

export function ArchiveGallery() {
  const now = useNow();
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<ArchiveEntry | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const completed = now === null ? [] : events.filter((e) => resolveStatus(e, now) === "completed").sort((a, b) => Date.parse(b.start) - Date.parse(a.start));
  const items = [...archive].sort((a, b) => b.date.localeCompare(a.date)).filter((a) => filter === "all" || a.type === filter);
  const counts = Object.fromEntries((Object.keys(archiveTypes) as ArchiveType[]).map((t) => [t, archive.filter((a) => a.type === t).length]));

  return (
    <div className="space-y-24">
      {/* operations on file */}
      <section aria-labelledby="ops-file">
        <div className="mb-8 flex items-end justify-between">
          <h2 id="ops-file" className="title text-2xl text-bone">Archived operations</h2>
          <Link href="/operations" className="meta text-muted hover:text-bone">Operations board</Link>
        </div>
        {completed.length ? (
          <ul className="grid gap-px bg-white/10 md:grid-cols-2">
            {completed.map((e) => {
              const u = utcParts(new Date(e.start));
              return (
                <li key={e.slug} className="bg-obsidian">
                  <Link href={`/operations/${e.slug}`} className="group relative isolate flex min-h-64 items-end overflow-hidden p-6">
                    <Image src={e.theme.heroImage} alt="" fill sizes="50vw" className="-z-10 object-cover opacity-40 grayscale transition-all duration-700 group-hover:opacity-60 group-hover:grayscale-0" />
                    <div className="absolute inset-0 -z-10 bg-gradient-to-t from-obsidian to-transparent" />
                    <div className="flex w-full items-end justify-between gap-4">
                      <div>
                        <p className="meta text-muted">{u.day} {u.monthShort} {u.year} · {e.kind}</p>
                        <p className="display mt-2 text-4xl text-bone">{e.title}</p>
                      </div>
                      <ArrowRight className="text-bone/60 group-hover:text-bone" />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="border-y border-white/12 py-10 text-bone/55">
            No operations have concluded yet. Each server start-up is filed here automatically once it ends.
          </p>
        )}
      </section>

      {/* media */}
      <section aria-labelledby="media-title">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
          <h2 id="media-title" className="title text-2xl text-bone">Community media</h2>
          <div role="group" aria-label="Filter by type" className="-mx-[var(--gutter)] flex gap-1 overflow-x-auto px-[var(--gutter)] [scrollbar-width:none] sm:mx-0 sm:px-0">
            {(["all", ...Object.keys(archiveTypes)] as Filter[]).map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={cn("meta min-h-10 shrink-0 border px-3 transition-colors", filter === f ? "border-bone text-bone" : "border-white/15 text-muted hover:text-bone")}
              >
                {f === "all" ? `All · ${archive.length}` : `${archiveTypes[f]} · ${counts[f]}`}
              </button>
            ))}
          </div>
        </div>

        {items.length ? (
          <ul className="columns-1 gap-3 sm:columns-2 lg:columns-3">
            {items.map((it) => (
              <li key={it.id} id={it.id} className="mb-3 break-inside-avoid">
                <button type="button" onClick={() => setOpen(it)} className="group relative block w-full overflow-hidden bg-charcoal text-left">
                  {it.image ? (
                    <Image src={it.image.src} alt={it.image.alt} width={it.image.width} height={it.image.height} sizes="(min-width:1024px) 33vw, 100vw" className="h-auto w-full transition-transform duration-700 group-hover:scale-[1.02]" />
                  ) : (
                    <span className="block aspect-video" />
                  )}
                  {it.type === "recording" && <span className="absolute left-4 top-4 grid h-10 w-10 place-items-center bg-obsidian/70 text-bone"><Play /></span>}
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-obsidian/90 to-transparent p-4">
                    <span className="meta block text-muted">{archiveTypes[it.type]} · {it.date}</span>
                    <span className="mt-1 block text-bone">{it.title}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="grid gap-10 border-y border-white/12 py-14 lg:grid-cols-12">
            <p className="display display-m text-bone/30 lg:col-span-6">Nothing filed yet.</p>
            <div className="lg:col-span-5 lg:col-start-8">
              <p className="prose-body">
                Only genuine community material is published here. Session photography, screenshots, livestream recordings and after-action reports will appear after the first operation.
              </p>
              <p className="prose-body mt-4">Have something to submit? Share it with staff in the Discord.</p>
              <div className="mt-6"><Action href={site.links.discord} variant="line" pendingLabel="Invite coming soon" className="text-bone">Discord</Action></div>
            </div>
          </div>
        )}
      </section>

      <dialog
        ref={dialog}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === dialog.current && setOpen(null)}
        className="m-auto max-h-[92vh] w-[min(92vw,1400px)] bg-transparent p-0 text-bone backdrop:bg-obsidian/92"
        aria-label={open?.title}
      >
        {open && (
          <figure className="m-0">
            {open.image && <Image src={open.image.src} alt={open.image.alt} width={open.image.width} height={open.image.height} sizes="92vw" className="max-h-[78vh] w-full object-contain" />}
            <figcaption className="flex flex-wrap items-start justify-between gap-4 pt-4">
              <div>
                <p className="meta text-muted">{archiveTypes[open.type]} · {open.date}{open.credit ? ` · ${open.credit}` : ""}</p>
                <p className="mt-1 text-lg">{open.title}</p>
                {open.description && <p className="mt-2 max-w-2xl text-sm text-bone/70">{open.description}</p>}
              </div>
              <div className="flex items-center gap-6">
                {open.url && <Action href={open.url} variant="line" className="text-bone">{open.type === "recording" ? "Watch" : "Open"}</Action>}
                <button type="button" onClick={() => setOpen(null)} className="grid h-11 w-11 place-items-center border border-white/20" aria-label="Close"><Close /></button>
              </div>
            </figcaption>
          </figure>
        )}
      </dialog>
    </div>
  );
}

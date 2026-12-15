import Image from "next/image";
import Link from "next/link";
import { archive, archiveTypes } from "@/content/archive";
import { featuredCandidate } from "@/lib/events";
import { utcParts } from "@/lib/time";
import { Action } from "@/components/ui/action";
import { Reveal } from "@/components/motion/reveal";

export function ArchivePreview() {
  const items = [...archive].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const next = featuredCandidate();
  return (
    <section aria-labelledby="archive-title" className="relative overflow-hidden bg-charcoal py-[var(--section-y)]">
      <Reveal className="shell">
        <div className="mb-14 grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="label mb-6" data-reveal>Community archive</p>
            <h2 id="archive-title" className="display display-l text-bone" data-reveal style={{ ["--i" as string]: 1 }}>
              The record of every operation.
            </h2>
          </div>
          <div className="lg:col-span-4 lg:col-start-9" data-reveal style={{ ["--i" as string]: 2 }}>
            <p className="prose-body">
              Session photography, community screenshots, livestream recordings and after-action reports, filed by operation.
            </p>
            <Action href="/archive" variant="line" className="mt-6 text-bone">Open the archive</Action>
          </div>
        </div>
      </Reveal>

      {items.length > 0 ? (
        <Reveal className="shell grid grid-cols-2 gap-2 md:grid-cols-6">
          {items.map((it, i) => (
            <Link key={it.id} href={`/archive#${it.id}`} data-reveal style={{ ["--i" as string]: i }} className={`group relative block overflow-hidden bg-industrial ${i === 0 ? "col-span-2 row-span-2 md:col-span-3" : "md:col-span-3 lg:col-span-1"}`}>
              {it.image && <Image src={it.image.src} alt={it.image.alt} width={it.image.width} height={it.image.height} sizes="(min-width:768px) 50vw, 100vw" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />}
              <span className="meta absolute bottom-3 left-3 text-bone/80">{archiveTypes[it.type]}</span>
            </Link>
          ))}
        </Reveal>
      ) : (
        <Reveal className="relative">
          <div className="filmstrip -mx-2 flex gap-3 overflow-hidden px-[var(--gutter)]" data-reveal>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="relative aspect-[16/10] w-[78vw] shrink-0 border border-white/10 bg-obsidian/60 sm:w-[44vw] lg:w-[27vw]">
                {i === 0 && next ? (
                  <div className="absolute inset-0 flex flex-col justify-between p-5">
                    <span className="meta text-red-hot">Reserved</span>
                    <div>
                      <p className="display text-3xl text-bone">{next.title}</p>
                      <p className="meta mt-2 text-muted">
                        {(() => { const u = utcParts(new Date(next.start)); return `${u.day} ${u.monthShort} ${u.year}`; })()} · First entries after the session
                      </p>
                    </div>
                  </div>
                ) : (
                  <span className="meta absolute bottom-4 left-5 text-bone/20 tabular">{String(i + 1).padStart(3, "0")}</span>
                )}
              </div>
            ))}
          </div>
          <div className="pointer-events-none absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-charcoal to-transparent" />
        </Reveal>
      )}
    </section>
  );
}

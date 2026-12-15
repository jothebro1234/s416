import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { coe } from "@/content/code-of-ethics";
import { asset } from "@/lib/base-path";
import { DocHeader } from "@/components/documents/doc-header";
import { Download } from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "Code of Ethics",
  description: "The Site-416 Code of Ethics: infraction system, code of conduct, facility protocols and facility locations.",
};

const toc = [
  { id: "purpose", label: "Purpose" },
  { id: "infractions", label: "Ch. 1 — Infraction System" },
  { id: "conduct", label: "Ch. 2 — Code of Conduct" },
  { id: "protocols", label: "Ch. 3 §1 — Facility Protocols" },
  { id: "locations", label: "Ch. 3 §2 — Facility Locations" },
  { id: "signatories", label: "Signatories" },
];

const penaltyTone = (p: string) => (p.includes("Major") ? "border-red bg-red text-paper" : p.includes("Minor") ? "border-red text-red" : "border-ink/40 text-ink/70");

export default function CodeOfEthicsPage() {
  return (
    <div className="paper min-h-screen pt-[var(--header-h)]">
      <div className="shell pb-[var(--section-y)] pt-16 md:pt-24">
        <DocHeader date="11-28-2026" />

        <div className="grid gap-y-12 lg:grid-cols-12 lg:gap-x-10">
          <aside className="lg:col-span-3">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
              <Image src="/emblems/ethics.png" alt="Site-416 Ethics insignia: a red Foundation emblem enclosing a raised fist holding scales over an eye" width={1024} height={1024} className="mb-8 hidden h-auto w-28 lg:block" />
              <nav aria-label="Contents">
                <p className="meta mb-3 text-ink/70">Contents</p>
                <ol className="border-t border-ink/20 text-sm">
                  {toc.map((t) => (
                    <li key={t.id} className="border-b border-ink/20">
                      <a href={`#${t.id}`} className="block py-2.5 text-ink/75 transition-colors hover:text-red">{t.label}</a>
                    </li>
                  ))}
                </ol>
              </nav>
              <a href={asset("/documents/site-416-code-of-ethics.pdf")} download className="link-line mt-6 text-ink">Download PDF <Download /></a>
              <p className="mt-6 text-xs leading-relaxed text-ink/70">Transcribed from the official document. The PDF is the authoritative version.</p>
            </div>
          </aside>

          <article className="lg:col-span-8 lg:col-start-5">
            <p className="label mb-6">Classification: {coe.classification}</p>
            <h1 className="display display-xl text-ink">Code of Ethics</h1>
            <dl className="meta mt-8 grid grid-cols-2 gap-6 border-y border-ink/20 py-5 text-ink/70 sm:grid-cols-3">
              <div><dt>Published</dt><dd className="mt-1 text-ink">{coe.published}</dd></div>
              <div><dt>Last updated</dt><dd className="mt-1 text-ink">{coe.updated}</dd></div>
              <div className="col-span-2 sm:col-span-1"><dt>Issued by</dt><dd className="mt-1 text-ink">Server Administration</dd></div>
            </dl>

            <section id="purpose" className="mt-16 scroll-mt-28">
              <h2 className="title mb-6 text-2xl text-ink">Purpose</h2>
              {coe.purpose.map((p) => <p key={p.slice(0, 20)} className="mb-5 max-w-[68ch] leading-relaxed text-ink/85">{p}</p>)}
            </section>

            <section id="infractions" className="mt-20 scroll-mt-28">
              <p className="meta mb-2 text-red">Chapter 1</p>
              <h2 className="display display-m text-ink">Infraction System &amp; Appeals</h2>
              <div className="mt-10 grid gap-px bg-ink/20 sm:grid-cols-3">
                {coe.infractions.map((f) => (
                  <div key={f.name} className="bg-paper p-6">
                    <p className={`meta inline-block border px-2 py-1 ${penaltyTone(f.name)}`}>{f.name}</p>
                    <p className="mt-5 font-medium text-ink">{f.description}</p>
                    <p className="mt-3 text-sm leading-relaxed text-ink/70">{f.punishment}</p>
                  </div>
                ))}
              </div>
              <p className="mt-6 max-w-[68ch] border-l-[3px] border-red pl-5 text-sm leading-relaxed text-ink/75"><span className="meta mr-2 text-ink">Notes</span>{coe.infractionNotes}</p>
            </section>

            <section id="conduct" className="mt-20 scroll-mt-28">
              <p className="meta mb-2 text-red">Chapter 2</p>
              <h2 className="display display-m text-ink">Code of Conduct</h2>
              {coe.conduct.map((sec) => (
                <div key={sec.section} className="mt-12">
                  <h3 className="title mb-4 text-xl text-ink">{sec.section}</h3>
                  {sec.intro && <p className="mb-6 max-w-[68ch] text-ink/80">{sec.intro}</p>}
                  <ol className="border-t-[3px] border-ink">
                    {sec.rules.map((r) => (
                      <li key={r.id} id={r.id.replace(/\W+/g, "").toLowerCase()} className="grid gap-x-6 gap-y-3 border-b border-ink/20 py-6 sm:grid-cols-[5.5rem_1fr_auto]">
                        <span className="meta tabular pt-1 text-red">{r.id}</span>
                        <div>
                          <p className="leading-relaxed text-ink">{r.text}</p>
                          {r.notes?.map((n) => <p key={n} className="mt-2 text-sm leading-relaxed text-ink/70">({n})</p>)}
                        </div>
                        <span className={`meta self-start justify-self-start whitespace-nowrap border px-2 py-1 sm:justify-self-end ${penaltyTone(r.penalty)}`}>{r.penalty}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </section>

            <section id="protocols" className="mt-20 scroll-mt-28">
              <p className="meta mb-2 text-red">Chapter 3 · §1</p>
              <h2 className="display display-m text-ink">Facility Protocols</h2>
              <ol className="mt-10 border-t-[3px] border-ink">
                {coe.protocols.map((p) => (
                  <li key={p.code} className="grid gap-x-8 gap-y-3 border-b border-ink/20 py-7 sm:grid-cols-[13rem_1fr]">
                    <div>
                      <p className="meta text-ink/70">{p.code}</p>
                      <p className="display mt-1 text-3xl text-ink">{p.name}</p>
                    </div>
                    <div>
                      <p className="leading-relaxed text-ink/85">{p.text}</p>
                      {p.activatedBy && <p className="meta mt-3 text-ink/70">Activated by — {p.activatedBy}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section id="locations" className="mt-20 scroll-mt-28">
              <p className="meta mb-2 text-red">Chapter 3 · §2</p>
              <h2 className="display display-m text-ink">Facility Locations</h2>
              <div className="mt-10 grid gap-px bg-ink/20 sm:grid-cols-2">
                {coe.locations.map((l) => (
                  <div key={l.name} className="bg-paper p-6">
                    <h3 className="title text-lg text-ink">{l.name}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-ink/75">{l.text}</p>
                    {l.notes && <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-ink/75">{l.notes.map((n) => <li key={n}>{n}</li>)}</ul>}
                  </div>
                ))}
              </div>
              <p className="mt-6 text-sm text-ink/70">Chapters 4–6 (Scientific &amp; Medicinal Conduct and further sections) are reserved in the official document and have not yet been published.</p>
            </section>

            <section id="signatories" className="mt-20 scroll-mt-28 border-t-[3px] border-ink pt-8">
              <h2 className="title mb-6 text-xl text-ink">Officialized by</h2>
              <ul className="space-y-2 text-ink/85">{coe.officializedBy.map((s) => <li key={s}>{s}</li>)}</ul>
              <span className="stamp mt-10 text-2xl">Public</span>
              <p className="mt-10 text-sm text-ink/70">Questions about this document go to the Enforcement Tactical Division of the <Link href="/departments/internal-security" className="underline underline-offset-2">Internal Security Department</Link>.</p>
            </section>
          </article>
        </div>
      </div>
    </div>
  );
}

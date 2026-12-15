import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { departments, divisions, getDepartment } from "@/content/departments";
import { site } from "@/content/site";
import { Action } from "@/components/ui/action";
import { Reveal } from "@/components/motion/reveal";
import { ArrowRight } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

export function generateStaticParams() {
  return departments.map((d) => ({ slug: d.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const d = getDepartment((await params).slug);
  if (!d) return {};
  return {
    title: d.name,
    description: d.summary,
    openGraph: { title: `${d.name} — Site-416`, description: d.brief, images: [{ url: `/og/dept-${d.slug}.jpg`, width: 1200, height: 630, alt: d.name }] },
    twitter: { card: "summary_large_image", images: [`/og/dept-${d.slug}.jpg`] },
  };
}

export default async function DepartmentPage({ params }: { params: Promise<{ slug: string }> }) {
  const d = getDepartment((await params).slug);
  if (!d) notFound();
  const i = departments.indexOf(d);
  const prev = departments[(i - 1 + departments.length) % departments.length];
  const next = departments[(i + 1) % departments.length];
  const ci = d.slug === "chaos-insurgency";
  const dormant = d.status === "inactive";

  return (
    <div className={cn("dept", ci && "dept--ci")} style={{ ["--accent" as string]: d.accent, ["--accent-text" as string]: d.accentText }}>
      {/* opening */}
      <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-obsidian pt-[var(--header-h)]">
        <div className="absolute inset-0 -z-10">
          <Image src={d.environment} alt={d.environmentAlt} fill preload sizes="100vw" className={cn("object-cover motion-safe:animate-[unveil_1800ms_var(--ease-out-expo)_both]", dormant && "grayscale-[0.5]")} />
          <div className="dept__wash absolute inset-0" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(9,10,11,0.94)_0%,rgba(9,10,11,0.7)_38%,rgba(9,10,11,0.15)_75%)] max-lg:bg-[linear-gradient(180deg,rgba(9,10,11,0.4)_0%,rgba(9,10,11,0.5)_40%,rgba(9,10,11,0.96)_75%)]" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-obsidian to-transparent" />
          <div className="grain absolute inset-0" />
          <div aria-hidden="true" className="dept__ghost is-active !-right-[8%] !top-[-6%] max-lg:hidden">
            <Image src={d.emblem} alt="" width={1128} height={1055} className="h-full w-auto" />
          </div>
        </div>

        <div className="shell grid flex-1 items-center gap-y-10 py-16 lg:grid-cols-12 lg:gap-x-10">
          <div className="order-2 lg:order-1 lg:col-span-7">
            <nav aria-label="Breadcrumb" className="meta mb-8 flex items-center gap-3 text-muted">
              <Link href="/departments" className="hover:text-bone">Departments</Link>
              <span aria-hidden="true">/</span>
              <span style={{ color: "var(--accent-text)" }}>{d.code}</span>
            </nav>
            <p className="meta mb-5 flex flex-wrap items-center gap-3 text-bone/70">
              {divisions[d.division].label}
              {dormant && <span className="border border-white/30 px-1.5 py-0.5">Inactive</span>}
            </p>
            <h1 className="dept__name display display-xl max-w-[12ch] text-bone motion-safe:animate-[rise_1000ms_var(--ease-out-expo)_150ms_both]">{d.name}</h1>
            <p className="lede mt-8 max-w-[52ch] motion-safe:animate-[rise_1000ms_var(--ease-out-expo)_280ms_both]">{d.summary}</p>
            <div className="mt-10 flex flex-wrap gap-3 motion-safe:animate-[rise_1000ms_var(--ease-out-expo)_380ms_both]">
              {dormant ? (
                <span className="pending min-h-[3.25rem] items-center border border-white/15 px-5 text-bone">Not recruiting · {d.entryProcess ?? "Entry closed"}</span>
              ) : d.recruitment === "internal" ? (
                <span className="pending text-bone">{d.entryProcess}</span>
              ) : (
                <Action href={d.applicationUrl} pendingLabel="Application form not yet published">Apply to the {d.code}</Action>
              )}
              <Action href="/join" variant="ghost">How to join</Action>
            </div>
          </div>
          <div className="order-1 flex justify-center lg:order-2 lg:col-span-5 lg:justify-end">
            <Image
              src={d.emblem}
              alt={d.emblemAlt}
              width={1128}
              height={1055}
              preload
              sizes="(min-width:1024px) 32vw, 60vw"
              className="h-auto w-[min(62vw,22rem)] drop-shadow-[0_0_3rem_color-mix(in_oklab,var(--accent-text)_35%,transparent)] motion-safe:animate-[unveil_1400ms_var(--ease-out-expo)_200ms_both] lg:w-[min(30vw,28rem)]"
            />
          </div>
        </div>
      </section>

      {/* file */}
      <section className="bg-obsidian pb-[var(--section-y)] pt-12">
        <Reveal className="shell grid gap-y-16 lg:grid-cols-12 lg:gap-x-10">
          <div className="lg:col-span-5">
            <h2 className="label mb-8" data-reveal>Responsibilities</h2>
            <ol className="border-t border-white/12">
              {d.responsibilities.map((r, n) => (
                <li key={r} className="flex gap-5 border-b border-white/12 py-5 text-lg text-bone/90" data-reveal style={{ ["--i" as string]: n }}>
                  <span className="meta tabular pt-1.5" style={{ color: "var(--accent-text)" }}>{String(n + 1).padStart(2, "0")}</span>
                  {r}
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            {d.units && (
              <div className="mb-16" data-reveal>
                <h2 className="label mb-8">Active units</h2>
                <ul className="border-t border-white/12">
                  {d.units.map((u) => (
                    <li key={u.designation} className="flex items-baseline justify-between gap-6 border-b border-white/12 py-5">
                      <span className="display text-[clamp(2rem,3.6vw,3.25rem)] text-bone">{u.designation}</span>
                      <span className="title text-right text-lg text-bone/70">&ldquo;{u.name}&rdquo;</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <h2 className="label mb-8" data-reveal>Department file</h2>
            <dl className="grid grid-cols-1 border-t border-white/12 sm:grid-cols-2" data-reveal style={{ ["--i" as string]: 1 }}>
              {[
                ["Designation", d.code],
                ["Division", divisions[d.division].short],
                ["Operational status", dormant ? "Inactive" : "Active"],
                [d.recruitment === "internal" ? "Entry process" : "Applications", d.recruitment === "internal" ? d.entryProcess ?? "Internal" : d.applicationUrl ? "Open" : "Form not yet published"],
              ].map(([k, v]) => (
                <div key={k} className="border-b border-white/12 py-5 sm:pr-6">
                  <dt className="meta text-muted">{k}</dt>
                  <dd className="mt-2 text-bone">{v}</dd>
                </div>
              ))}
              <div className="border-b border-white/12 py-5 sm:col-span-2">
                <dt className="meta text-muted">Guidelines</dt>
                <dd className="mt-2">
                  <Action href={d.guidelinesUrl} variant="line" className="text-bone" pendingLabel="Not yet published — announced in the Discord">
                    Read the {d.code} guidelines
                  </Action>
                </dd>
              </div>
            </dl>
            <p className="mt-6 text-sm text-bone/55" data-reveal style={{ ["--i" as string]: 2 }}>
              All personnel are also bound by the <Link href="/guidelines/code-of-ethics" className="underline decoration-white/30 underline-offset-2 hover:text-bone">Site-416 Code of Ethics</Link>
              {site.links.discord ? <> and announcements in the <a href={site.links.discord} className="underline decoration-white/30 underline-offset-2 hover:text-bone" target="_blank" rel="noopener noreferrer">Discord</a></> : null}.
            </p>
          </div>
        </Reveal>
      </section>

      {/* next / previous */}
      <nav aria-label="Other departments" className="grid border-t border-white/10 bg-obsidian md:grid-cols-2">
        {[{ dep: prev, dir: "Previous" }, { dep: next, dir: "Next" }].map(({ dep, dir }) => (
          <Link
            key={dir}
            href={`/departments/${dep.slug}`}
            className={cn("group relative isolate flex min-h-[18rem] items-end overflow-hidden p-[var(--gutter)]", dir === "Next" && "md:justify-end md:text-right")}
          >
            <Image src={dep.environment} alt="" fill sizes="50vw" className="-z-10 object-cover opacity-30 transition-[opacity,transform] duration-700 group-hover:scale-[1.03] group-hover:opacity-50" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-obsidian via-obsidian/60 to-obsidian/20" />
            <div>
              <p className="meta mb-3 text-muted">{dir} department</p>
              <p className="display display-m flex items-center gap-4 text-bone">
                {dir === "Previous" && <ArrowRight className="rotate-180" size={22} />}
                {dep.name}
                {dir === "Next" && <ArrowRight size={22} className="transition-transform group-hover:translate-x-1" />}
              </p>
            </div>
          </Link>
        ))}
      </nav>
    </div>
  );
}

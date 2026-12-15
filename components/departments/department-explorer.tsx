"use client";
import Image from "next/image";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { departments, departmentsByDivision, divisions, type Department } from "@/content/departments";
import { site } from "@/content/site";
import { Action } from "@/components/ui/action";
import { ArrowRight } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/**
 * Department showcase. A vertical index on the left, a cinematic stage on the
 * right. Selecting a department opens its environment along the seam, resolves
 * its emblem, and shifts the accent light of the whole composition.
 */
export function DepartmentExplorer({ initial = "security" }: { initial?: string }) {
  const [index, setIndex] = useState(() => Math.max(0, departments.findIndex((d) => d.slug === initial)));
  const [history, setHistory] = useState<number[]>([]);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const chips = useRef<(HTMLButtonElement | null)[]>([]);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const uid = useId();
  const d = departments[index];
  const ci = d.slug === "chaos-insurgency";
  const dormant = d.status === "inactive";

  const select = (i: number, focus?: "tab" | "chip") => {
    const n = (i + departments.length) % departments.length;
    if (n === index) return;
    setHistory((h) => [...h.slice(-1), index]);
    setIndex(n);
    if (focus === "tab") tabs.current[n]?.focus();
    if (focus === "chip") chips.current[n]?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const map: Record<string, number> = { ArrowDown: index + 1, ArrowRight: index + 1, ArrowUp: index - 1, ArrowLeft: index - 1, Home: 0, End: departments.length - 1 };
    if (e.key in map) {
      e.preventDefault();
      select(map[e.key], "tab");
    }
  };

  const prev = history[history.length - 1];

  return (
    <div
      className={cn("dept relative", ci && "dept--ci", dormant && "dept--dormant")}
      style={{ ["--accent" as string]: d.accent, ["--accent-text" as string]: d.accentText }}
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-y-8 lg:grid-cols-12 lg:gap-x-10">
        {/* ---------------------------------------------------- index (desktop) */}
        <div className="hidden lg:col-span-4 lg:block">
          <div role="tablist" aria-orientation="vertical" aria-label="Departments" className="flex flex-col gap-9">
            {departmentsByDivision().map((group) => (
              <div key={group.division} role="presentation">
                <p className="meta mb-3 text-muted" role="presentation">{group.label}</p>
                <div className="flex flex-col border-t border-white/10" role="presentation">
                  {group.items.map((item) => {
                    const i = departments.indexOf(item);
                    const sel = i === index;
                    return (
                      <button
                        key={item.slug}
                        ref={(el) => { tabs.current[i] = el; }}
                        role="tab"
                        id={`${uid}-tab-${item.slug}`}
                        aria-selected={sel}
                        aria-controls={`${uid}-panel`}
                        tabIndex={sel ? 0 : -1}
                        onClick={() => select(i)}
                        onKeyDown={onKey}
                        className={cn(
                          "group relative flex items-center justify-between gap-4 border-b border-white/10 py-3 pl-0 pr-1 text-left transition-[padding,color] duration-300 ease-[var(--ease-out-expo)]",
                          sel ? "pl-5 text-bone" : "text-bone/55 hover:pl-2 hover:text-bone/85",
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn("absolute bottom-2 left-0 top-2 w-[3px] origin-center transition-transform duration-300", sel ? "scale-y-100" : "scale-y-0")}
                          style={{ background: "var(--accent-text)" }}
                        />
                        <span className={cn("display text-[clamp(1.5rem,2vw,2rem)] leading-none", item.slug === "chaos-insurgency" && "font-[family-name:var(--font-stencil)]")}>
                          {item.name}
                        </span>
                        <span className="meta shrink-0 tabular">
                          {item.status === "inactive" ? <span className="text-bone/70">Inactive</span> : item.code}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ---------------------------------------------------- chips (mobile) */}
        <div className="min-w-0 lg:hidden">
          <div role="tablist" aria-label="Departments" className="-mx-[var(--gutter)] flex snap-x snap-mandatory gap-2 overflow-x-auto px-[var(--gutter)] pb-1 [scrollbar-width:none]">
            {departments.map((item, i) => {
              const sel = i === index;
              return (
                <button
                  key={item.slug}
                  ref={(el) => { chips.current[i] = el; }}
                  role="tab"
                  aria-selected={sel}
                  aria-controls={`${uid}-panel`}
                  aria-label={item.name}
                  onClick={() => select(i, "chip")}
                  className={cn(
                    "flex min-h-14 shrink-0 snap-start items-center gap-2.5 border px-3 transition-colors duration-200",
                    sel ? "border-[color:var(--accent-text)] bg-white/5 text-bone" : "border-white/12 text-bone/55",
                  )}
                >
                  <Image src={item.emblem} alt="" width={64} height={60} className="h-8 w-auto" />
                  <span className="meta tabular">{item.code}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ---------------------------------------------------- stage */}
        <div className="min-w-0 lg:col-span-8">
          <div
            id={`${uid}-panel`}
            role="tabpanel"
            aria-labelledby={`${uid}-tab-${d.slug}`}
            className="dept__stage relative isolate overflow-hidden bg-charcoal"
            onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
            onTouchEnd={(e) => {
              if (!touch.current) return;
              const dx = e.changedTouches[0].clientX - touch.current.x;
              const dy = e.changedTouches[0].clientY - touch.current.y;
              if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) select(index + (dx < 0 ? 1 : -1), "chip");
              touch.current = null;
            }}
          >
            {/* environments */}
            <div className="absolute inset-0 -z-10">
              {departments.map((item, i) => (
                <Image
                  key={item.slug}
                  src={item.environment}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 64vw, 100vw"
                  className={cn(
                    "dept__env object-cover",
                    i === index ? "is-active" : i === prev ? "is-prev" : "is-idle",
                    item.status === "inactive" && "grayscale-[0.55]",
                  )}
                />
              ))}
              <div className="dept__wash absolute inset-0" />
              <div className="absolute inset-0 z-[2] bg-[linear-gradient(0deg,rgba(9,10,11,0.95)_0%,rgba(9,10,11,0.55)_40%,rgba(9,10,11,0.1)_75%),linear-gradient(90deg,rgba(9,10,11,0.85)_0%,rgba(9,10,11,0.45)_45%,transparent_70%)] max-lg:bg-[linear-gradient(0deg,rgba(9,10,11,1)_0%,rgba(9,10,11,0.9)_55%,rgba(9,10,11,0.25)_85%)]" />
              <div className="grain absolute inset-0" />
            </div>

            {/* emblem: vast and faint behind, sharp in front */}
            {departments.map((item, i) => (
              <div key={item.slug} aria-hidden="true" className={cn("dept__ghost", i === index && "is-active")}>
                <Image src={item.emblem} alt="" width={1128} height={1055} sizes="60vw" className="h-full w-auto" />
              </div>
            ))}
            <div className="dept__emblem-slot">
              {departments.map((item, i) => (
                <Image
                  key={item.slug}
                  src={item.emblem}
                  alt={i === index ? item.emblemAlt : ""}
                  aria-hidden={i !== index}
                  width={1128}
                  height={1055}
                  sizes="(min-width: 1024px) 22vw, 50vw"
                  className={cn("dept__emblem", i === index && "is-active")}
                />
              ))}
            </div>

            {/* copy */}
            <div key={d.slug} className="dept__copy relative flex h-full flex-col justify-end p-6 pt-[clamp(15rem,58vw,19rem)] sm:p-8 sm:pt-[19rem] lg:p-12">
              <p className="meta flex flex-wrap items-center gap-x-3 gap-y-1 text-bone/70" style={{ ["--n" as string]: 0 }}>
                <span style={{ color: "var(--accent-text)" }}>{d.code}</span>
                <span aria-hidden="true" className="h-px w-6 bg-white/30" />
                <span>{divisions[d.division].short}</span>
                {dormant && <span className="border border-white/30 px-1.5 py-0.5 text-bone/80">Inactive</span>}
              </p>
              <h3 className="dept__name display mt-4 max-w-[13ch] text-[clamp(2.6rem,5.6vw,5.5rem)] text-bone" style={{ ["--n" as string]: 1 }}>
                {d.name}
              </h3>
              <p className="mt-5 max-w-[52ch] text-[0.98rem] leading-relaxed text-bone/75" style={{ ["--n" as string]: 2 }}>
                {d.summary}
              </p>

              <dl className="mt-7 grid max-w-xl grid-cols-2 gap-x-8 gap-y-4 border-t border-white/15 pt-5 text-sm" style={{ ["--n" as string]: 3 }}>
                <div>
                  <dt className="meta text-muted">Operational status</dt>
                  <dd className="mt-1 text-bone">{dormant ? "Inactive" : "Active"}</dd>
                </div>
                <div>
                  <dt className="meta text-muted">{d.recruitment === "internal" ? "Entry" : "Applications"}</dt>
                  <dd className="mt-1 text-bone">
                    {d.recruitment === "internal" ? "Internal selection" : d.applicationUrl ? "Open" : "Form not yet published"}
                  </dd>
                </div>
                {d.units && (
                  <div className="col-span-2">
                    <dt className="meta text-muted">Active units</dt>
                    <dd className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-bone">
                      {d.units.map((u) => (
                        <span key={u.designation}>
                          <span className="tabular" style={{ color: "var(--accent-text)" }}>{u.designation}</span> {u.name}
                        </span>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3" style={{ ["--n" as string]: 4 }}>
                {d.applicationUrl && !dormant && <Action href={d.applicationUrl} variant="line" className="text-bone">Apply to the {d.code}</Action>}
                {d.guidelinesUrl && <Action href={d.guidelinesUrl} variant="line" className="text-bone">{d.code} guidelines</Action>}
              </div>
            </div>

            {/* controls */}
            <div className="absolute right-4 top-4 flex gap-1 sm:right-6 sm:top-6">
              <button type="button" onClick={() => select(index - 1, "chip")} className="grid h-11 w-11 place-items-center border border-white/15 bg-obsidian/40 text-bone/80 backdrop-blur-sm transition-colors hover:text-bone" aria-label="Previous department">
                <ArrowRight className="rotate-180" />
              </button>
              <button type="button" onClick={() => select(index + 1, "chip")} className="grid h-11 w-11 place-items-center border border-white/15 bg-obsidian/40 text-bone/80 backdrop-blur-sm transition-colors hover:text-bone" aria-label="Next department">
                <ArrowRight />
              </button>
            </div>
            <p className="meta pointer-events-none absolute left-6 top-6 hidden tabular text-bone/50 sm:block lg:left-12 lg:top-10" aria-hidden="true">
              {String(index + 1).padStart(2, "0")} / {String(departments.length).padStart(2, "0")}
            </p>
          </div>
          <p className="meta mt-4 text-muted">
            Environment imagery is concept artwork. Insignia are the official {site.name} department emblems.
          </p>
        </div>
      </div>
    </div>
  );
}

export type { Department };

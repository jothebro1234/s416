"use client";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { Reveal } from "@/components/motion/reveal";
import { useLive } from "./live-provider";

/** The six facility codes from the Code of Ethics, with the one currently in effect lit. */
export function Protocols() {
  const { live, status } = useLive();
  const current = site.protocols.find((p) => p.code === live.protocol) ?? site.protocols[0];
  const during = status === "live";

  return (
    <section id="protocols" aria-labelledby="protocols-title" className="relative isolate overflow-hidden bg-obsidian py-[var(--section-y)]" style={{ ["--code" as string]: current.color }}>
      <div aria-hidden="true" className="protocols__glow absolute inset-0 -z-10" />
      <Reveal className="shell">
        <div className="mb-14 grid gap-10 lg:mb-20 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="label mb-6" data-reveal>Facility protocols</p>
            <h2 id="protocols-title" className="display display-l text-bone" data-reveal style={{ ["--i" as string]: 1 }}>
              Current status
            </h2>
          </div>
          <p className="prose-body lg:col-span-4 lg:col-start-9" data-reveal style={{ ["--i" as string]: 2 }}>
            Site-416 runs on six facility codes. Staff update the active code {during ? "live during this session" : "during sessions"}; it changes here as soon as they do.
          </p>
        </div>

        <div className="protocols__current mb-16 border-y border-white/12 py-10 md:py-14" data-reveal="seam" aria-live="polite">
          <p className="meta flex items-center gap-3 text-bone/70">
            <span aria-hidden="true" className="protocols__lamp" />
            In effect{during ? " · live" : ""}
          </p>
          <p className="display mt-4 text-[clamp(3.5rem,11vw,11rem)] leading-[0.82] text-bone">
            Code <span style={{ color: current.code === "Black" ? "#8d8d8d" : current.color }}>{current.code}</span>
          </p>
          <p className="mt-5 flex flex-wrap items-baseline gap-x-6 gap-y-2">
            <span className="title text-2xl text-bone">{current.name}</span>
            <span className="text-bone/70">{current.summary}</span>
          </p>
        </div>

        <ol className="grid gap-px bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
          {site.protocols.map((p, i) => {
            const active = p.code === current.code;
            return (
              <li
                key={p.code}
                aria-current={active ? "true" : undefined}
                className={cn("relative bg-obsidian p-6 transition-colors duration-500 md:p-8", active ? "bg-charcoal" : "")}
                data-reveal
                style={{ ["--i" as string]: i }}
              >
                <span aria-hidden="true" className={cn("absolute inset-x-0 top-0 h-[3px] transition-opacity duration-500", active ? "opacity-100" : "opacity-45")} style={{ background: p.color }} />
                <p className="meta flex items-center justify-between text-bone/60">
                  <span>Code {p.code}</span>
                  {active && <span className="text-bone">Active</span>}
                </p>
                <p className={cn("display mt-4 text-[2.25rem] leading-none", active ? "text-bone" : "text-bone/75")}>{p.name}</p>
                <p className="mt-3 text-sm leading-relaxed text-bone/65">{p.summary}</p>
              </li>
            );
          })}
        </ol>
      </Reveal>
    </section>
  );
}

"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/cn";

const chapters = [
  {
    label: "Protocol",
    title: "Serious roleplay, run on procedure.",
    body: "Site-416 operates under a published Code of Ethics. Facility codes, clearance levels and a chain of command shape every session, from a routine shift to a full containment breach.",
    image: "/images/env/corridor.jpg",
    caption: "Service corridor",
    alt: "Concept render of a long concrete service corridor with personnel walking toward a sealed door",
  },
  {
    label: "Departments",
    title: "Every role has a post in the facility.",
    body: "Security holds the Class-D Containment Zone. Mobile Task Forces answer breaches. Researchers, medics, intelligence officers and internal security work alongside them — and the Chaos Insurgency works against them.",
    image: "/images/env/containment.jpg",
    caption: "Class-D containment block",
    alt: "Concept render of a two-tier Class-D cell block with guards and Class-D personnel under sodium light",
  },
  {
    label: "Research",
    title: "Science, under observation.",
    body: "Scientific personnel test and document anomalies through controlled experiments, with Class-D subjects in the chamber and security and medical staff on hand.",
    image: "/images/env/lab.jpg",
    caption: "Observation laboratory",
    alt: "Concept render of researchers watching an anomalous monolith through observation glass under amber light",
  },
  {
    label: "Sessions",
    title: "Scheduled operations. Player-driven stories.",
    body: "Server start-ups are planned and announced in advance. What happens once the doors open is decided by the people inside.",
    image: "/images/env/hero-wide.jpg",
    caption: "Main containment hall",
    alt: "Concept render of the main containment hall and the 416 blast door",
  },
];

export function Discover() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);
  const stageRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));

    // the active photograph settles into its final crop as the reader moves through the chapter
    let raf = 0;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const s = sectionRef.current, st = stageRef.current;
        if (!s || !st || reduce) return;
        const r = s.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
        st.style.setProperty("--p", p.toFixed(4));
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={sectionRef} aria-labelledby="discover-title" className="relative bg-obsidian">
      <Reveal className="shell pb-16 pt-[var(--section-y)] md:pb-24">
        <p className="label mb-8" data-reveal>Discover Site-416</p>
        <h2 id="discover-title" className="display display-xl max-w-[14ch] text-bone" data-reveal style={{ ["--i" as string]: 1 }}>
          Behind the containment doors.
        </h2>
      </Reveal>

      <div className="shell grid lg:grid-cols-12 lg:gap-x-10">
        {/* sticky stage (desktop) */}
        <div className="hidden lg:col-span-7 lg:block">
          <div ref={stageRef} className="sticky top-[calc(var(--header-h)+2rem)] h-[calc(100svh-var(--header-h)-4rem)] overflow-hidden bg-charcoal" style={{ ["--p" as string]: 0 }}>
            {chapters.map((c, i) => (
              <figure
                key={c.image}
                className={cn(
                  "absolute inset-0 m-0 transition-[clip-path] duration-[1000ms] ease-[var(--ease-door)]",
                  i === active ? "[clip-path:inset(0_0_0_0)]" : i < active ? "[clip-path:inset(0_0_100%_0)]" : "[clip-path:inset(100%_0_0_0)]",
                )}
                aria-hidden={i !== active}
              >
                <Image
                  src={c.image}
                  alt={c.alt}
                  fill
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  className="object-cover"
                  style={{ transform: `scale(calc(1.14 - var(--p) * 0.14))`, transformOrigin: "50% 60%" }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian/70 via-transparent to-transparent" />
                <figcaption className="meta absolute bottom-5 left-5 flex items-center gap-3 text-bone/70">
                  <span className="tabular text-red-hot">{String(i + 1).padStart(2, "0")}</span>
                  {c.caption}
                  <span className="text-bone/40">· Concept render</span>
                </figcaption>
              </figure>
            ))}
            {/* chapter progress */}
            <div className="absolute right-5 top-5 flex gap-1.5" aria-hidden="true">
              {chapters.map((c, i) => (
                <span key={c.label} className={cn("h-[2px] w-6 transition-colors duration-500", i === active ? "bg-bone" : "bg-bone/25")} />
              ))}
            </div>
          </div>
        </div>

        {/* chapters */}
        <div className="lg:col-span-5">
          {chapters.map((c, i) => (
            <Reveal
              as="article"
              key={c.label}
              ref={(el: HTMLElement | null) => { refs.current[i] = el; }}
              data-index={i}
              className="flex flex-col justify-center py-14 lg:min-h-[86svh] lg:py-0"
            >
              <div className="relative mb-10 aspect-[4/5] overflow-hidden sm:aspect-[16/10] lg:hidden" data-reveal="seam">
                <Image src={c.image} alt={c.alt} fill sizes="100vw" className="object-cover" />
                <span className="meta absolute bottom-4 left-4 text-bone/70">{c.caption} · Concept render</span>
              </div>
              <p className="meta mb-5 flex items-center gap-3 text-muted" data-reveal>
                <span className="tabular text-red-hot">{String(i + 1).padStart(2, "0")}</span>
                <span aria-hidden="true" className="h-px w-8 bg-white/25" />
                {c.label}
              </p>
              <h3 className="display display-m max-w-[16ch] text-bone" data-reveal style={{ ["--i" as string]: 1 }}>{c.title}</h3>
              <p className="prose-body mt-6 max-w-[44ch] text-[1.0625rem]" data-reveal style={{ ["--i" as string]: 2 }}>{c.body}</p>
            </Reveal>
          ))}
        </div>
      </div>

      <Protocols />
    </section>
  );
}

function Protocols() {
  return (
    <Reveal className="shell pb-[var(--section-y)] pt-20 md:pt-28">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4" data-reveal>
        <h3 className="title text-xl text-bone md:text-2xl">Facility protocols</h3>
        <p className="meta text-muted">Site-416 Code of Ethics · Chapter 3</p>
      </div>
      <ol className="-mx-[var(--gutter)] flex snap-x snap-mandatory gap-px overflow-x-auto px-[var(--gutter)] pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 xl:grid-cols-6">
        {site.protocols.map((p, i) => (
          <li
            key={p.code}
            className="group relative w-[72vw] shrink-0 snap-start bg-charcoal p-6 transition-colors duration-300 hover:bg-industrial sm:w-[44vw] md:w-auto"
            data-reveal
            style={{ ["--i" as string]: i }}
          >
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] transition-[height] duration-300 group-hover:h-[6px]" style={{ background: p.color, boxShadow: p.code === "Black" ? "inset 0 0 0 1px rgba(255,255,255,0.25)" : undefined }} />
            <p className="meta mt-3 text-muted">Code {p.code}</p>
            <p className="display mt-3 text-[1.9rem] text-bone">{p.name}</p>
            <p className="mt-4 text-sm leading-relaxed text-bone/65">{p.summary}</p>
          </li>
        ))}
      </ol>
    </Reveal>
  );
}

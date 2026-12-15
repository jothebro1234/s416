"use client";
import Image from "next/image";
import { departments } from "@/content/departments";
import { cn } from "@/lib/cn";
import { useLive } from "./live-provider";

/** Compact strip: every department with the number of players staff have reported for it. */
export function DepartmentRoster() {
  const { live } = useLive();
  const counts = departments.map((d) => live.roster[d.slug]);
  const reported = counts.filter((n): n is number => typeof n === "number");
  const total = reported.reduce((a, b) => a + b, 0);

  return (
    <section id="departments" aria-labelledby="departments-title" className="border-t border-white/10 bg-obsidian py-10 md:py-14">
      <div className="mx-auto w-full max-w-[120rem] px-[clamp(0.75rem,2vw,2.5rem)]">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <h2 id="departments-title" className="title text-xl text-bone md:text-2xl">Departments</h2>
          <p className="meta text-bone/55">
            {reported.length ? (
              <>
                <span className="tabular text-bone">{total}</span> players across departments
              </>
            ) : (
              "Player counts not reported yet"
            )}
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-px border border-white/10 bg-white/10 md:grid-cols-4">
          {departments.map((d, i) => {
            const n = counts[i];
            const dormant = d.status === "inactive";
            return (
              <li key={d.slug} className={cn("roster__cell relative flex items-center gap-2.5 bg-obsidian p-3 sm:gap-3 md:p-4", dormant && "is-dormant")} style={{ ["--accent" as string]: d.accentText }}>
                <Image src={d.emblem} alt="" width={96} height={90} className="h-7 w-auto shrink-0 sm:h-9 md:h-10" />
                <div className="min-w-0 flex-1">
                  <p className="meta truncate text-bone/55" title={d.name}>
                    <span style={{ color: d.accentText }}>{d.code}</span>
                    {dormant && <span className="ml-1.5 text-bone/45 max-md:hidden">· Inactive</span>}
                  </p>
                  <p className="text-[0.82rem] leading-snug text-bone/80 [overflow-wrap:anywhere]">{d.name}</p>
                </div>
                <p className="shrink-0 text-right">
                  <span className={cn("display block text-[1.9rem] leading-none tabular", typeof n === "number" ? "text-bone" : "text-bone/30")}>
                    {typeof n === "number" ? n : "—"}
                  </span>
                  <span className="sr-only">{typeof n === "number" ? ` players in ${d.name}` : ` — no count reported for ${d.name}`}</span>
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

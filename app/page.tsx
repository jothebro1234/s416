import { Hero } from "@/components/sections/hero";
import { UpcomingOperation } from "@/components/sections/upcoming-operation";
import { Discover } from "@/components/sections/discover";
import { JoinProcess } from "@/components/sections/join-process";
import { ArchivePreview } from "@/components/sections/archive-preview";
import { DepartmentExplorer } from "@/components/departments/department-explorer";
import { Reveal } from "@/components/motion/reveal";
import { Action } from "@/components/ui/action";
import { featuredCandidate } from "@/lib/events";

export default function Home() {
  return (
    <>
      <Hero />
      <UpcomingOperation fallback={featuredCandidate()} />
      <Discover />
      <section id="departments" aria-labelledby="departments-title" className="relative bg-obsidian pb-[var(--section-y)]">
        <Reveal className="shell mb-14 grid gap-8 border-t border-white/10 pt-[var(--section-y)] lg:mb-20 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="label mb-6" data-reveal>Departments</p>
            <h2 id="departments-title" className="display display-xl text-bone" data-reveal style={{ ["--i" as string]: 1 }}>
              Choose your post.
            </h2>
          </div>
          <div className="lg:col-span-4 lg:col-start-9" data-reveal style={{ ["--i" as string]: 2 }}>
            <p className="prose-body">
              Seven Foundation departments and one Group of Interest. Members may apply to up to two; Class-D is open to everyone.
            </p>
            <Action href="/departments" variant="line" className="mt-6 text-bone">Compare departments</Action>
          </div>
        </Reveal>
        <div className="shell">
          <DepartmentExplorer />
        </div>
      </section>
      <JoinProcess />
      <ArchivePreview />
    </>
  );
}

import { SessionStage } from "@/components/live/session-stage";
import { Protocols } from "@/components/live/protocols";
import { DepartmentExplorer } from "@/components/departments/department-explorer";
import { Reveal } from "@/components/motion/reveal";

export default function Home() {
  return (
    <>
      <SessionStage />
      <section id="departments" aria-labelledby="departments-title" className="relative bg-obsidian py-[var(--section-y)]">
        <Reveal className="shell mb-14 grid gap-8 lg:mb-20 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="label mb-6" data-reveal>Departments</p>
            <h2 id="departments-title" className="display display-xl text-bone" data-reveal style={{ ["--i" as string]: 1 }}>
              Choose your post.
            </h2>
          </div>
          <p className="prose-body lg:col-span-4 lg:col-start-9" data-reveal style={{ ["--i" as string]: 2 }}>
            Seven Foundation departments and one Group of Interest. Members may apply to up to two; Class-D is open to everyone and doesn&rsquo;t count.
          </p>
        </Reveal>
        <div className="shell">
          <DepartmentExplorer />
        </div>
      </section>
      <Protocols />
    </>
  );
}

import { site } from "@/content/site";
import { Action } from "@/components/ui/action";
import { Reveal } from "@/components/motion/reveal";
import { DocHeader } from "@/components/documents/doc-header";

export const joinSteps = [
  {
    n: "01",
    title: "Join the Roblox Group",
    body: "Join the Site-416 Professional Roleplay group on Roblox.",
    action: { href: site.links.robloxGroup, label: "Roblox group", pending: "Link coming soon" },
  },
  {
    n: "02",
    title: "Join the Discord Community",
    body: "Announcements, applications and scheduled sessions are coordinated in the Discord.",
    action: { href: site.links.discord, label: "Discord", pending: "Invite coming soon" },
  },
  {
    n: "03",
    title: "Complete Verification",
    body: "Complete verification in the Discord server to link your membership.",
    action: null,
  },
  {
    n: "04",
    title: "Select Your Departments",
    body: "Choose up to two departments and apply. Class-D is available to you straight away.",
    action: { href: "/departments", label: "Browse departments", pending: "" },
  },
];

export const clauses = [
  "Members may apply for up to two departments.",
  "Class-D is automatically available to every member.",
  "Class-D does not count toward the department limit.",
  "Applications are reviewed manually.",
  "Department assignments can be changed through the appropriate process.",
];

export function JoinProcess({ headingLevel = 2 }: { headingLevel?: 1 | 2 }) {
  const H = headingLevel === 1 ? "h1" : "h2";
  return (
    <section id="join" aria-labelledby="join-title" className="paper relative py-[var(--section-y)]">
      <Reveal className="shell">
        <div data-reveal>
          <DocHeader />
        </div>

        <div className="grid gap-y-14 lg:grid-cols-12 lg:gap-x-10">
          <div className="lg:col-span-5">
            <p className="label mb-6" data-reveal>How to join</p>
            <H id="join-title" className="display display-l text-ink" data-reveal style={{ ["--i" as string]: 1 }}>
              Personnel <br />intake.
            </H>
            <p className="lede mt-8 max-w-[38ch]" data-reveal style={{ ["--i" as string]: 2 }}>
              Joining Site-416 is a short, organized process. Four steps take you from visitor to assigned personnel.
            </p>
          </div>

          <ol className="lg:col-span-7">
            {joinSteps.map((s, i) => (
              <li key={s.n} className="grid grid-cols-[auto_1fr] gap-x-6 border-t border-ink/20 py-7 sm:grid-cols-[6.5rem_1fr_auto] sm:items-baseline md:gap-x-10" data-reveal style={{ ["--i" as string]: i + 1 }}>
                <span className="display tabular row-span-2 text-[clamp(3rem,6vw,4.75rem)] leading-[0.8] text-ink sm:row-span-1">{s.n}</span>
                <div>
                  <h3 className="title text-[1.35rem] text-ink">{s.title}</h3>
                  <p className="mt-2 max-w-[44ch] text-ink/70">{s.body}</p>
                </div>
                <div className="col-start-2 mt-4 sm:col-start-3 sm:mt-0 sm:justify-self-end">
                  {s.action && (
                    <Action href={s.action.href} variant="line" pendingLabel={s.action.pending || undefined} className="text-ink">
                      {s.action.label}
                    </Action>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* department assignment clauses */}
        <div className="mt-20 grid gap-y-10 border-t-[3px] border-ink pt-10 lg:grid-cols-12 lg:gap-x-10" data-reveal>
          <div className="lg:col-span-4">
            <h3 className="title text-xl text-ink">Department assignment</h3>
            <p className="mt-4 max-w-xs text-sm text-ink/65">Terms that apply to every applicant.</p>
            <span className="stamp mt-8 text-[1.35rem]">Class-D · Open to all</span>
          </div>
          <ol className="grid gap-x-10 sm:grid-cols-2 lg:col-span-8">
            {clauses.map((c, i) => (
              <li key={c} className="flex gap-4 border-t border-ink/20 py-4 text-ink/85">
                <span className="meta tabular pt-1 text-red">§{i + 1}</span>
                <span>{c}</span>
              </li>
            ))}
          </ol>
        </div>
      </Reveal>
    </section>
  );
}

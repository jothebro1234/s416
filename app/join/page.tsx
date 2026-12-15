import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { departments } from "@/content/departments";
import { site } from "@/content/site";
import { JoinProcess } from "@/components/sections/join-process";
import { PageIntro } from "@/components/ui/page-intro";
import { Reveal } from "@/components/motion/reveal";
import { Action } from "@/components/ui/action";

export const metadata: Metadata = {
  title: "How to Join",
  description: "Join Site-416 Professional Roleplay: the Roblox group, the Discord, verification, and department applications.",
};

export default function JoinPage() {
  const open = departments.filter((d) => d.status === "active" && d.recruitment === "open");
  return (
    <>
      <PageIntro
        label="Community onboarding"
        title={<>From visitor <br />to personnel.</>}
        lede="Four steps, completed once. After that, every scheduled operation is open to you — Class-D from day one, and your departments once your applications are accepted."
        image="/images/env/hero-wide.jpg"
      >
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          <Action href={site.links.robloxGroup} pendingLabel="Link coming soon">Roblox group</Action>
          <Action href={site.links.discord} variant="ghost" pendingLabel="Invite coming soon">Discord</Action>
        </div>
      </PageIntro>

      <JoinProcess />

      <section aria-labelledby="choose-title" className="bg-obsidian py-[var(--section-y)]">
        <Reveal className="shell">
          <div className="mb-12 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="label mb-6" data-reveal>Step 04</p>
              <h2 id="choose-title" className="display display-l text-bone" data-reveal style={{ ["--i" as string]: 1 }}>Departments accepting applicants</h2>
            </div>
            <p className="prose-body lg:col-span-4 lg:col-start-9" data-reveal style={{ ["--i" as string]: 2 }}>
              Pick up to two. Read each department&rsquo;s page before applying — application forms are linked there once published.
            </p>
          </div>
          <ul className="grid gap-px bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {open.map((d, i) => (
              <li key={d.slug} className="bg-obsidian" data-reveal style={{ ["--i" as string]: i }}>
                <Link href={`/departments/${d.slug}`} className="group flex h-full flex-col gap-8 p-6 transition-colors hover:bg-charcoal">
                  <Image src={d.emblem} alt="" width={160} height={150} className="h-16 w-auto self-start transition-transform duration-500 group-hover:scale-105" />
                  <span>
                    <span className="meta block" style={{ color: d.accentText }}>{d.code}</span>
                    <span className="display mt-2 block text-[1.75rem] text-bone">{d.name}</span>
                    <span className="mt-3 block text-sm text-bone/60">{d.brief}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>
    </>
  );
}

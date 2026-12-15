import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { departments, divisions } from "@/content/departments";
import { DepartmentExplorer } from "@/components/departments/department-explorer";
import { PageIntro } from "@/components/ui/page-intro";
import { Reveal } from "@/components/motion/reveal";
import { ArrowRight } from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "Departments",
  description: "Explore the departments of Site-416: Security, Mobile Task Forces, Rapid Response Team, Scientific, Medical, Intelligence Agency, Internal Security, and the Chaos Insurgency.",
  openGraph: { title: "Departments — Site-416", images: [{ url: "/og/dept-mobile-task-forces.jpg", width: 1200, height: 630 }] },
};

export default function DepartmentsPage() {
  return (
    <>
      <PageIntro
        label="Department directory"
        title={<>Seven departments. <span className="text-bone/40">One adversary.</span></>}
        lede="Every member of Site-416 serves in a department. Compare responsibilities and availability below, then apply to up to two. Class-D is open to everyone and does not count toward the limit."
        image="/images/env/containment.jpg"
      />

      <section aria-labelledby="explorer-title" className="bg-obsidian pb-[var(--section-y)]">
        <div className="shell">
          <h2 id="explorer-title" className="sr-only">Department explorer</h2>
          <DepartmentExplorer />
        </div>
      </section>

      <section aria-labelledby="register-title" className="paper py-[var(--section-y)]">
        <Reveal className="shell">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6" data-reveal>
            <div>
              <p className="label mb-5">Comparison</p>
              <h2 id="register-title" className="display display-l text-ink">Department register</h2>
            </div>
            <p className="meta max-w-xs text-ink/70">Application and guideline links appear here as soon as each department publishes them.</p>
          </div>

          <div className="-mx-[var(--gutter)] overflow-x-auto px-[var(--gutter)]" data-reveal style={{ ["--i" as string]: 1 }}>
            <table className="w-full min-w-[880px] border-collapse text-left text-sm">
              <caption className="sr-only">Comparison of Site-416 departments</caption>
              <thead>
                <tr className="border-y-[3px] border-ink">
                  {["Department", "Division", "Responsibilities", "Status", "Entry", "Guidelines"].map((h) => (
                    <th key={h} scope="col" className="meta py-3 pr-6 font-medium text-ink/70">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {departments.map((d) => (
                  <tr key={d.slug} className="group border-b border-ink/15 align-top transition-colors hover:bg-ink/[0.035]">
                    <th scope="row" className="py-5 pr-6 font-normal">
                      <Link href={`/departments/${d.slug}`} className="flex items-center gap-4">
                        <Image src={d.emblem} alt="" width={96} height={90} className="h-11 w-auto" />
                        <span>
                          <span className="title block text-lg text-ink">{d.name}</span>
                          <span className="meta text-ink/70">{d.code}</span>
                        </span>
                        <ArrowRight className="ml-auto text-ink/40 transition-transform group-hover:translate-x-1 group-hover:text-ink" />
                      </Link>
                    </th>
                    <td className="py-5 pr-6 text-ink/75">{divisions[d.division].short}</td>
                    <td className="max-w-[22rem] py-5 pr-6 text-ink/75">{d.brief}</td>
                    <td className="py-5 pr-6">
                      <span className={`meta inline-flex items-center gap-2 ${d.status === "active" ? "text-ink" : "text-ink/70"}`}>
                        <span className={`h-2 w-2 ${d.status === "active" ? "bg-ink" : "border border-ink/50"}`} />
                        {d.status === "active" ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="py-5 pr-6 text-ink/75">
                      {d.recruitment === "internal" ? "Internal selection" : d.applicationUrl ? <a className="underline underline-offset-2" href={d.applicationUrl} target="_blank" rel="noopener noreferrer">Apply</a> : "Application — form pending"}
                    </td>
                    <td className="py-5 pr-6 text-ink/75">
                      {d.guidelinesUrl ? <a className="underline underline-offset-2" href={d.guidelinesUrl} target="_blank" rel="noopener noreferrer">Read</a> : "Not yet published"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      </section>
    </>
  );
}

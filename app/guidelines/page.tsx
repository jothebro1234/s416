import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { documents } from "@/content/guidelines";
import { departments } from "@/content/departments";
import { Reveal } from "@/components/motion/reveal";
import { asset } from "@/lib/base-path";
import { DocHeader } from "@/components/documents/doc-header";
import { ArrowRight, Download, Doc } from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "Guidelines",
  description: "The Site-416 document directory: Code of Ethics, department guidelines, community regulations and application requirements.",
};

const fmtDate = (iso?: string) => (iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso)) : "—");

export default function GuidelinesPage() {
  return (
    <div className="paper min-h-screen pt-[var(--header-h)]">
      <Reveal className="shell pb-[var(--section-y)] pt-16 md:pt-24">
        <div data-reveal><DocHeader /></div>
        <div className="grid gap-y-10 lg:grid-cols-12 lg:gap-x-10">
          <div className="lg:col-span-6">
            <p className="label mb-6" data-reveal>Document directory</p>
            <h1 className="display display-xl text-ink" data-reveal style={{ ["--i" as string]: 1 }}>Guidelines</h1>
          </div>
          <p className="lede self-end lg:col-span-5 lg:col-start-8" data-reveal style={{ ["--i" as string]: 2 }}>
            The documents that govern conduct at Site-416. Department guidelines take precedence over the Code of Ethics where they differ.
          </p>
        </div>

        {/* community documents */}
        <section aria-labelledby="community-docs" className="mt-24">
          <h2 id="community-docs" className="meta mb-4 text-ink/70" data-reveal>Community &amp; applications</h2>
          <ul className="border-t-[3px] border-ink">
            {documents.map((doc, i) => {
              const available = Boolean(doc.page || doc.file || doc.url);
              return (
                <li key={doc.id} className="grid gap-x-10 gap-y-4 border-b border-ink/20 py-8 md:grid-cols-12" data-reveal style={{ ["--i" as string]: i }}>
                  <div className="md:col-span-1"><span className="meta tabular text-ink/70">{String(i + 1).padStart(2, "0")}</span></div>
                  <div className="md:col-span-5">
                    <h3 className={`display text-[clamp(2rem,3.4vw,3rem)] ${available ? "text-ink" : "text-ink/40"}`}>
                      {doc.page ? <Link href={doc.page} className="transition-colors hover:text-red">{doc.title}</Link> : doc.title}
                    </h3>
                    <p className="mt-3 max-w-[46ch] text-ink/70">{doc.description}</p>
                  </div>
                  <dl className="meta grid grid-cols-2 gap-x-6 gap-y-3 self-start text-ink/70 md:col-span-3">
                    <div><dt>Class</dt><dd className="mt-1 text-ink">{doc.classification}</dd></div>
                    <div><dt>Status</dt><dd className={`mt-1 ${available ? "text-ink" : "text-red"}`}>{available ? "Published" : "Not yet published"}</dd></div>
                    {doc.published && <div className="col-span-2"><dt>Published</dt><dd className="mt-1 text-ink">{fmtDate(doc.published)}</dd></div>}
                  </dl>
                  <div className="flex flex-col items-start gap-1 self-start md:col-span-3 md:items-end">
                    {doc.page && <Link href={doc.page} className="link-line text-ink">Read online <ArrowRight /></Link>}
                    {doc.file && <a href={asset(doc.file)} download className="link-line text-ink">Download PDF <Download /></a>}
                    {doc.url && <a href={doc.url} target="_blank" rel="noopener noreferrer" className="link-line text-ink">Open document <Doc /></a>}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* department guidelines */}
        <section aria-labelledby="dept-docs" className="mt-24">
          <h2 id="dept-docs" className="meta mb-4 text-ink/70" data-reveal>Department guidelines</h2>
          <ul className="grid border-t-[3px] border-ink sm:grid-cols-2">
            {departments.map((d, i) => (
              <li key={d.slug} className="flex items-center gap-5 border-b border-ink/20 py-5 sm:odd:pr-8 sm:even:pl-8 sm:even:border-l sm:even:border-l-ink/20" data-reveal style={{ ["--i" as string]: i }}>
                <Image src={d.emblem} alt="" width={96} height={90} className="h-10 w-auto shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="title truncate text-lg text-ink">{d.name}</p>
                  <p className="meta text-ink/70">{d.guidelinesUrl ? "Published" : "Not yet published"}</p>
                </div>
                {d.guidelinesUrl ? (
                  <a href={d.guidelinesUrl} target="_blank" rel="noopener noreferrer" className="link-line text-ink">Open <Doc /></a>
                ) : (
                  <Link href={`/departments/${d.slug}`} className="meta text-ink/70 hover:text-ink">Department page</Link>
                )}
              </li>
            ))}
          </ul>
        </section>
      </Reveal>
    </div>
  );
}

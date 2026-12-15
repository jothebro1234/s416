import Image from "next/image";
import { Action } from "@/components/ui/action";

export default function NotFound() {
  return (
    <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-obsidian pt-[var(--header-h)]">
      <Image src="/images/env/corridor.jpg" alt="" fill sizes="100vw" className="-z-10 object-cover opacity-35" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-obsidian via-obsidian/70 to-obsidian/30" />
      <div className="shell pb-20">
        <p className="label mb-6">Error 404 · Unassigned sector</p>
        <h1 className="display display-xxl text-bone">Access <br /><span className="text-bone/35">not found.</span></h1>
        <p className="lede mt-8 max-w-[44ch]">This corridor doesn&rsquo;t lead anywhere. The page may have moved, or the link may be mistyped.</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Action href="/">Return to Site-416</Action>
          <Action href="/#departments" variant="ghost">Departments</Action>
        </div>
      </div>
    </section>
  );
}

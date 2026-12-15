import Link from "next/link";
import Image from "next/image";
import { site } from "@/content/site";
import { asset } from "@/lib/base-path";
import { Wordmark } from "@/components/ui/wordmark";
import { Action } from "@/components/ui/action";
import { Reveal } from "@/components/motion/reveal";

const siteLinks = [
  { href: "/", label: "Home" },
  { href: "/departments", label: "Departments" },
  { href: "/operations", label: "Operations" },
  { href: "/archive", label: "Archives" },
  { href: "/join", label: "How to Join" },
  { href: "/guidelines", label: "Guidelines" },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-obsidian">
      {/* threshold image */}
      <div className="relative h-[78svh] min-h-[520px] max-h-[920px]">
        <Image
          src="/images/env/threshold.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-[50%_60%]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-obsidian via-obsidian/10 to-obsidian" />
        <Reveal className="shell relative flex h-full flex-col justify-end pb-14 md:pb-20">
          <div className="grid gap-10 md:grid-cols-12 md:items-end">
            <div className="md:col-span-7">
              <p className="label mb-6" data-reveal>Personnel intake is open</p>
              <h2 className="display display-xl text-bone" data-reveal style={{ ["--i" as string]: 1 }}>
                Report to <br className="hidden sm:block" />Site-416.
              </h2>
            </div>
            <div className="md:col-span-5 md:justify-self-end md:text-right" data-reveal style={{ ["--i" as string]: 2 }}>
              <p className="lede mb-8 max-w-md md:ml-auto">
                Start with the Roblox group and the Discord. Every department is reached through the same intake process.
              </p>
              <Action href="/join">Join the Community</Action>
            </div>
          </div>
        </Reveal>
      </div>

      <div className="shell relative">
        <div className="rule text-bone" />
        <div className="grid gap-12 py-14 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="meta mb-4 text-muted">{site.institution}</p>
            <p className="prose-body max-w-sm text-sm">{site.description}</p>
          </div>
          <nav aria-label="Footer" className="md:col-span-3 md:col-start-6">
            <p className="meta mb-4 text-muted">Site</p>
            <ul className="space-y-2">
              {siteLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-bone/80 transition-colors hover:text-bone">{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="md:col-span-2">
            <p className="meta mb-4 text-muted">Community</p>
            <ul className="space-y-2 text-bone/80">
              <li>{site.links.discord ? <a className="hover:text-bone" href={site.links.discord} target="_blank" rel="noopener noreferrer">Discord</a> : <span className="text-bone/65">Discord <span className="meta">soon</span></span>}</li>
              <li>{site.links.robloxGroup ? <a className="hover:text-bone" href={site.links.robloxGroup} target="_blank" rel="noopener noreferrer">Roblox Group</a> : <span className="text-bone/65">Roblox Group <span className="meta">soon</span></span>}</li>
            </ul>
          </div>
          <div className="md:col-span-2">
            <p className="meta mb-4 text-muted">Documents</p>
            <ul className="space-y-2 text-bone/80">
              <li><Link className="hover:text-bone" href="/guidelines/code-of-ethics">Code of Ethics</Link></li>
              <li><a className="hover:text-bone" href={asset("/documents/site-416-code-of-ethics.pdf")} download>Code of Ethics (PDF)</a></li>
            </ul>
          </div>
        </div>
      </div>

      {/* closing mark */}
      <div className="relative select-none overflow-hidden" aria-hidden="true">
        <Wordmark className="wordmark--ghost block w-full translate-y-[8%] text-center text-[21.6vw] [--wm-shift:0.03em]" />
      </div>

      <div className="shell relative border-t border-white/10 py-8">
        <div className="grid gap-6 text-xs leading-relaxed text-muted md:grid-cols-12">
          <p className="md:col-span-7">
            Content relating to the SCP Foundation, including the SCP Foundation logo, is licensed under{" "}
            <a className="underline decoration-white/30 underline-offset-2 hover:text-bone" href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer">Creative Commons Attribution-ShareAlike 3.0</a>{" "}
            and all concepts originate from{" "}
            <a className="underline decoration-white/30 underline-offset-2 hover:text-bone" href="https://scp-wiki.wikidot.com" target="_blank" rel="noopener noreferrer">scp-wiki.wikidot.com</a>{" "}
            and its authors. Site-416 Professional Roleplay is a fan community and is not affiliated with Roblox Corporation or the SCP Wiki.
          </p>
          <p className="md:col-span-4 md:col-start-9 md:text-right">
            Environment imagery on this website is original concept artwork rendered for Site-416, not in-game footage.
          </p>
        </div>
      </div>
    </footer>
  );
}

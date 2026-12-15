"use client";
import { Wordmark } from "@/components/ui/wordmark";
import { Action } from "@/components/ui/action";
import { useLive } from "@/components/live/live-provider";

export function SiteFooter() {
  const { links } = useLive();
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-obsidian">
      <div className="shell flex flex-wrap items-center justify-between gap-6 py-10">
        <Wordmark className="text-[2.25rem] text-bone" />
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          <Action href={links.discord} variant="line" pendingLabel="Coming soon" className="text-bone">Discord</Action>
          <Action href={links.robloxGroup} variant="line" pendingLabel="Coming soon" className="text-bone">Roblox group</Action>
        </div>
      </div>
      <div className="shell border-t border-white/10 py-6 text-xs leading-relaxed text-bone/60">
        <p className="max-w-3xl">
          Content relating to the SCP Foundation is licensed under{" "}
          <a className="underline underline-offset-2 hover:text-bone" href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>{" "}
          and originates from{" "}
          <a className="underline underline-offset-2 hover:text-bone" href="https://scp-wiki.wikidot.com" target="_blank" rel="noopener noreferrer">the SCP Wiki</a>{" "}
          and its authors. Site-416 Professional Roleplay is a fan community and is not affiliated with Roblox Corporation or the SCP Wiki.
          Environment imagery is original concept artwork.
        </p>
      </div>
    </footer>
  );
}

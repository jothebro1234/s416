import { site } from "@/content/site";
import { featuredCandidate } from "@/lib/events";
import { Wordmark } from "@/components/ui/wordmark";
import { Action } from "@/components/ui/action";
import { ArtImage } from "@/components/ui/art-image";
import { Parallax } from "@/components/motion/parallax";
import { Dust } from "@/components/motion/dust";
import { NextOperationRail } from "@/components/events/next-operation-rail";
import { ArrowDown } from "@/components/ui/icons";

/**
 * The permanent Site-416 hero: the main containment hall.
 * Typography holds the dark left of the frame; the 416 door holds the right.
 */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="hero relative isolate h-[100svh] min-h-[640px] overflow-hidden bg-obsidian">
      {/* environment */}
      <div className="absolute inset-0 -z-10">
        <Parallax className="absolute inset-0 origin-[70%_50%]">
          <ArtImage
            wide="/images/env/hero-wide.jpg"
            tall="/images/env/hero-tall.jpg"
            alt="Concept render of Site-416's main containment hall: a monumental blast door marked 416, guarded by personnel under cold light"
            priority
            quality={82}
            className="img-cover object-[50%_38%] md:object-[72%_50%]"
          />
        </Parallax>
        {/* light leaking from the door seam, breathing very slowly */}
        <div
          aria-hidden="true"
          className="absolute inset-0 hidden mix-blend-screen md:block motion-safe:animate-[breathe_9s_ease-in-out_infinite] [--breathe-min:0.35] [--breathe-max:0.7]"
          style={{ background: "radial-gradient(18% 34% at 77.2% 66%, rgba(190,224,240,0.28), transparent 70%)" }}
        />
        <div aria-hidden="true" className="fog">
          <div className="fog__layer" />
          <div className="fog__layer fog__layer--2" />
        </div>
        <Dust className="absolute inset-0 h-full w-full" density={60} />
        {/* readability */}
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,rgba(9,10,11,0.88)_0%,rgba(9,10,11,0.55)_34%,rgba(9,10,11,0)_62%)] max-md:bg-[linear-gradient(180deg,rgba(9,10,11,0.2)_0%,rgba(9,10,11,0)_30%,rgba(9,10,11,0.72)_62%,rgba(9,10,11,0.96)_100%)]" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-obsidian to-transparent" />
        <div aria-hidden="true" className="grain absolute inset-0" />
      </div>

      {/* content */}
      <div className="shell relative flex h-full flex-col pt-[var(--header-h)]">
        <div className="flex flex-1 flex-col justify-end pb-10 md:justify-center md:pb-0">
          <div className="hero-rise">
            <p className="label mb-6 md:mb-8">
              <span>{site.institution}</span>
              <span aria-hidden="true" className="hidden text-bone/30 sm:inline">/</span>
              <span className="hidden sm:inline">Roblox Roleplay Community</span>
            </p>
            <h1 id="hero-title" className="m-0">
              <Wordmark className="display-xxl block text-bone [font-size:calc((100vw-2*var(--gutter))/2.7)] sm:[font-size:19vw] lg:[font-size:clamp(5.4rem,15.4vw,17.5rem)]" />
              <span className="title mt-4 flex items-center gap-4 text-[clamp(1.15rem,2.1vw,2rem)] text-bone md:mt-6">
                <span aria-hidden="true" className="h-[3px] w-10 bg-red-hot md:w-14" />
                Professional Roleplay
              </span>
            </h1>
            <p className="lede mt-7 max-w-[34ch] md:mt-10 md:max-w-[38ch]">
              A professional SCP roleplay community built around immersive operations, organized departments, and player-driven storytelling.
            </p>
            <div className="mt-8 flex flex-col gap-3 xs:flex-row xs:flex-wrap xs:items-center sm:gap-4 md:mt-10">
              <Action href="/join" className="xs:min-w-56">Join Site-416</Action>
              <Action href="#departments" variant="ghost" className="xs:min-w-56">Explore Departments</Action>
            </div>
          </div>
        </div>

        {/* bottom rail */}
        <div className="hero-rise-late relative pb-6 md:pb-8">
          <div className="seam mb-5" />
          <div className="flex items-center justify-between gap-6">
            <NextOperationRail fallback={featuredCandidate()} />
            <a href="#operations" className="meta hidden items-center gap-3 text-muted transition-colors hover:text-bone md:flex">
              Descend <ArrowDown />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";
import { useEffect } from "react";
import { Wordmark } from "@/components/ui/wordmark";

/**
 * Opening transition (~1.8s, once per browsing session, homepage only).
 * The whole sequence is CSS; this component only allows skipping and cleans up.
 * A thin line draws across the dark; the mark resolves from it; the "doors" part.
 */
export function Intro() {
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.intro !== "play") return;
    const end = () => {
      root.removeAttribute("data-intro");
      window.removeEventListener("keydown", end);
      window.removeEventListener("wheel", end);
      window.removeEventListener("touchstart", end);
    };
    const t = window.setTimeout(end, 1950);
    window.addEventListener("keydown", end, { once: true });
    window.addEventListener("wheel", end, { once: true, passive: true });
    window.addEventListener("touchstart", end, { once: true, passive: true });
    return () => {
      window.clearTimeout(t);
      end();
    };
  }, []);

  return (
    <div
      className="intro"
      aria-hidden="true"
      onClick={() => document.documentElement.removeAttribute("data-intro")}
    >
      <div className="intro__half intro__half--top" />
      <div className="intro__half intro__half--bottom" />
      <div className="intro__line" />
      <Wordmark className="intro__mark" />
      <span className="intro__skip meta">Click to skip</span>
    </div>
  );
}

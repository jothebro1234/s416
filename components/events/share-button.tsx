"use client";
import { useState } from "react";
import { Share } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

export function ShareButton({ path, title, className }: { path: string; title: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = new URL(path, window.location.origin).toString();
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try { await navigator.share({ title, url }); return; } catch { /* dismissed */ }
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };
  return (
    <button type="button" onClick={share} className={cn("btn btn--ghost", className)}>
      <span aria-live="polite">{copied ? "Link copied" : "Share event"}</span>
      <Share className="btn__icon" />
    </button>
  );
}

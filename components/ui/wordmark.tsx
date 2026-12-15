import { cn } from "@/lib/cn";

/**
 * The SITE-416 wordmark: live type cut along a single horizontal seam, with the
 * lower half offset by a hairline and the hyphen rendered as a red bar.
 */
export function Wordmark({ className, label = "Site-416", as: Tag = "span" }: { className?: string; label?: string; as?: "span" | "h1" | "p" }) {
  const face = (
    <>
      SITE<span className="wordmark__dash" />416
    </>
  );
  return (
    <Tag className={cn("wordmark", className)} aria-label={label} role={Tag === "span" ? "img" : undefined}>
      <span className="wordmark__half wordmark__top" aria-hidden="true">{face}</span>
      <span className="wordmark__half wordmark__bottom" aria-hidden="true">{face}</span>
    </Tag>
  );
}

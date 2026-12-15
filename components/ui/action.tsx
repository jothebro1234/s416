import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { asset } from "@/lib/base-path";
import { ArrowRight, ArrowUpRight } from "./icons";

type Variant = "primary" | "ghost" | "ink" | "line";

interface Props {
  href: string | null | undefined;
  children: ReactNode;
  variant?: Variant;
  className?: string;
  /** Shown instead of the action when href is not configured. */
  pendingLabel?: string;
  download?: boolean | string;
  icon?: "arrow" | "external" | "none" | ReactNode;
}

const isExternal = (href: string) => /^https?:\/\//.test(href);

/**
 * Every call-to-action on the site. When a link has not been configured yet
 * (href is null) it renders an honest, non-interactive note instead of a dead button.
 */
export function Action({ href, children, variant = "primary", className, pendingLabel, download, icon = "arrow" }: Props) {
  if (!href) {
    if (pendingLabel === undefined) return null;
    return (
      <span className={cn("pending", className)}>
        <span className="text-current/90">{children}</span>
        <span aria-hidden="true">—</span>
        <span>{pendingLabel}</span>
      </span>
    );
  }
  const external = isExternal(href);
  const glyph =
    icon === "arrow" ? (external ? <ArrowUpRight className="btn__icon" /> : <ArrowRight className="btn__icon" />) :
    icon === "external" ? <ArrowUpRight className="btn__icon" /> :
    icon === "none" ? null : icon;
  const cls = cn(variant === "line" ? "link-line" : "btn", variant === "ghost" && "btn--ghost", variant === "ink" && "btn--ink", className);
  const content = (
    <>
      <span>{children}</span>
      {glyph}
    </>
  );
  if (external || download) {
    return (
      <a href={external ? href : asset(href)} className={cls} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...(download ? { download: download === true ? "" : download } : {})}>
        {content}
        {external && <span className="sr-only"> (opens in a new tab)</span>}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {content}
    </Link>
  );
}

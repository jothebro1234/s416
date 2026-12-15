import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export const dynamic = "force-static";
import { departments } from "@/content/departments";
import { events } from "@/content/events";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/departments", "/operations", "/join", "/guidelines", "/guidelines/code-of-ethics", "/archive",
    ...departments.map((d) => `/departments/${d.slug}`),
    ...events.map((e) => `/operations/${e.slug}`)];
  return paths.map((p) => ({ url: `${site.url}${p}`, changeFrequency: p.startsWith("/operations") ? "daily" : "weekly", priority: p === "" ? 1 : 0.7 }));
}

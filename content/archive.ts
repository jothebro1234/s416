/**
 * Community archive.
 *
 * Staff: only add genuine community material here. Images go in
 * /public/images/archive/. Completed operations from content/events.ts are
 * listed in the archive automatically and do not need an entry here.
 *
 * Example entry:
 * {
 *   id: "blacktide-briefing",
 *   type: "photography",
 *   title: "Pre-session briefing",
 *   date: "2026-12-20",
 *   operation: "blacktide",
 *   image: { src: "/images/archive/blacktide-briefing.jpg", width: 1920, height: 1080, alt: "..." },
 *   credit: "Captured by <username>",
 * }
 */

export type ArchiveType = "photography" | "screenshot" | "recording" | "report";

export interface ArchiveEntry {
  id: string;
  type: ArchiveType;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  /** Slug of the related operation in content/events.ts, if any. */
  operation?: string;
  image?: { src: string; width: number; height: number; alt: string };
  /** For recordings: a YouTube/Twitch/Medal link. For reports: a document link. */
  url?: string;
  credit?: string;
  description?: string;
}

export const archiveTypes: Record<ArchiveType, string> = {
  photography: "Session photography",
  screenshot: "Community screenshots",
  recording: "Livestream recordings",
  report: "After-action reports",
};

export const archive: ArchiveEntry[] = [];

/**
 * Operations (scheduled server start-ups and other events).
 *
 * Staff: add a new object to `events` for each session. The homepage always
 * features the next event that has not finished. Once an event ends (or is
 * marked completed) it moves to the archive automatically.
 *
 * Times are ISO 8601 in UTC ("Z"). Visitors see them converted to their own
 * timezone automatically.
 *
 * `statusOverride` lets staff force a state regardless of the clock:
 *   null | "scheduled" | "live" | "completed" | "cancelled"
 */

export type EventStatus = "scheduled" | "live" | "completed" | "cancelled";

export interface EventTheme {
  /** Main accent for the event microsite. */
  accent: string;
  /** Secondary accent (warnings, highlights). */
  signal: string;
  /** Page background tone. */
  base: string;
  heroImage: string;
  heroImageTall: string;
  heroAlt: string;
}

export interface OperationEvent {
  slug: string;
  title: string;
  kind: string;
  map: string;
  /** Start time, ISO 8601 UTC. */
  start: string;
  /**
   * Expected length in minutes, used for the "Live" window and calendar end time.
   * Staff: replace with the planned session length.
   */
  durationMinutes: number;
  statusOverride: EventStatus | null;
  livestream: boolean;
  /** Stream URL once known (e.g. Twitch / YouTube). */
  livestreamUrl: string | null;
  /** Roblox server/experience link for the session, if one is shared publicly. */
  robloxSessionUrl: string | null;
  summary: string;
  details: string[];
  requirements: string[];
  poster: { src: string; alt: string; width: number; height: number };
  /** Image used when the event link is shared on Discord. Defaults to the poster. */
  ogImage?: string;
  theme: EventTheme;
}

export const events: OperationEvent[] = [
  {
    slug: "blacktide",
    title: "BLACKTIDE",
    kind: "Scheduled Server Start-Up",
    map: "BLACKTIDE",
    start: "2026-12-20T19:30:00Z",
    durationMinutes: 120,
    statusOverride: null,
    livestream: true,
    livestreamUrl: null,
    robloxSessionUrl: null,
    summary:
      "The first scheduled session on the new BLACKTIDE map. The start-up will be livestreamed.",
    details: [
      "First scheduled session using the new BLACKTIDE map",
      "Class-D is open to all players",
      "Participants must follow assigned roles",
      "Department personnel must review their guidelines",
    ],
    requirements: [
      "Join the Site-416 Discord and complete verification before the session.",
      "Play your assigned role. Class-D is available to every player.",
      "Department personnel should review their department guidelines beforehand.",
      "Follow the Site-416 Code of Ethics for the duration of the session.",
    ],
    poster: {
      src: "/images/events/blacktide-poster.png",
      alt: "BLACKTIDE scheduled SSU poster: Site-416 Professional Roleplay department emblems around the BLACKTIDE title, with start times across timezones",
      width: 1920,
      height: 1080,
    },
    ogImage: "/images/events/blacktide-poster.png",
    theme: {
      accent: "#4fd1c1",
      signal: "#ed343b",
      base: "#040808",
      heroImage: "/images/env/blacktide-wide.jpg",
      heroImageTall: "/images/env/blacktide-tall.jpg",
      heroAlt: "Concept render of a flooded containment hall: black water, teal light, and red warning beacons",
    },
  },
];

export function getEvent(slug: string) {
  return events.find((e) => e.slug === slug);
}

/**
 * Site-wide configuration.
 *
 * Staff: this is the one place to set community links. Any link left as `null`
 * is hidden or shown as "not yet published" across the whole website — no
 * other file needs to change when a link is added.
 */
export const site = {
  name: "Site-416",
  fullName: "Site-416 Professional Roleplay",
  descriptor: "Professional Roleplay",
  institution: "SCP Foundation",
  description:
    "A professional SCP roleplay community on Roblox built around immersive operations, organized departments, and player-driven storytelling.",

  /** Public URL of the deployed website. Used for share links and Open Graph previews. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",

  links: {
    /** Permanent Discord invite, e.g. "https://discord.gg/xxxxxxx" */
    discord: null as string | null,
    /** Roblox group page, e.g. "https://www.roblox.com/communities/0000000/Site-416" */
    robloxGroup: null as string | null,
    /** Roblox experience (game) page, if members should be linked to it. */
    robloxExperience: null as string | null,
  },

  /** Facility protocols, transcribed from the Code of Ethics (Chapter 3 §1). */
  protocols: [
    { code: "Green", name: "All Clear", color: "#3f8f5c", summary: "Standard operations. Civil personnel may conduct scientific and medical events." },
    { code: "Yellow", name: "Active Threat", color: "#c9a227", summary: "Class-D containment is unstable. New civil events are withheld." },
    { code: "Orange", name: "Breakout", color: "#d0662a", summary: "Class-D have overrun containment. Civil personnel evacuate." },
    { code: "Purple", name: "Infiltration", color: "#7b4fa0", summary: "Hostile GOI presence. All events are halted." },
    { code: "Black", name: "Severance", color: "#2a2a2a", summary: "The facility is largely compromised. Civil personnel evacuate." },
    { code: "White", name: "Pale Choir", color: "#e9e7e1", summary: "Self-destruct sequence. All personnel evacuate." },
  ],
} as const;

export type SiteLinks = typeof site.links;

export const nav = [
  { href: "#next", label: "Next session" },
  { href: "#departments", label: "Departments" },
  { href: "#protocols", label: "Protocols" },
] as const;

/**
 * Live status feed: live/status.json in this repository, edited by staff on GitHub during a session.
 * Read through the GitHub API so edits appear within seconds (no redeploy). Must be a public repo.
 */
export const liveFeed = {
  repo: "jothebro1234/s416",
  branch: "main",
  path: "live/status.json",
  /** Poll interval around a session (seconds). Outside that window it checks every few minutes. */
  pollSeconds: 20,
} as const;

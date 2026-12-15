/**
 * Department directory.
 *
 * Staff: descriptions below are the official department texts. To publish a
 * guideline document or application form, set `guidelinesUrl` / `applicationUrl`.
 * `recruitment` controls the application call-to-action:
 *   "open"      – applications accepted (shows Apply when applicationUrl is set)
 *   "internal"  – entry by internal selection only (no public application)
 *   "closed"    – not recruiting
 */

export type DepartmentStatus = "active" | "inactive";
export type Recruitment = "open" | "internal" | "closed";
export type Division = "combative" | "civil" | "goi";

export interface Department {
  slug: string;
  code: string;
  name: string;
  division: Division;
  status: DepartmentStatus;
  recruitment: Recruitment;
  /** Official one-paragraph description. */
  summary: string;
  /** Short line used in compact layouts. */
  brief: string;
  /** Concise responsibilities, drawn from the official description. */
  responsibilities: string[];
  units?: { designation: string; name: string }[];
  entryProcess?: string;
  accent: string;
  /** Lighter accent for text on dark backgrounds. */
  accentText: string;
  emblem: string;
  emblemAlt: string;
  environment: string;
  environmentAlt: string;
  guidelinesUrl: string | null;
  applicationUrl: string | null;
}

export const divisions: Record<Division, { label: string; short: string }> = {
  combative: { label: "Combative Departments", short: "Combative" },
  civil: { label: "Civil & Intelligence Departments", short: "Civil & Intelligence" },
  goi: { label: "Groups of Interest", short: "Group of Interest" },
};

export const departments: Department[] = [
  {
    slug: "security",
    code: "SD",
    name: "Security Department",
    division: "combative",
    status: "active",
    recruitment: "open",
    summary:
      "The Security Department is in charge of securing and defending the Foundation from numerous hazards and minor concerns. Their duties range from the upkeep of security in the Class-D Containment to escorting scientific or medical events.",
    brief: "Facility security, Class-D containment, and escorts for scientific and medical events.",
    responsibilities: [
      "Maintain security across Foundation facilities",
      "Oversee the Class-D Containment Zone",
      "Escort and protect scientific and medical events",
    ],
    accent: "#7d8185",
    accentText: "#b9bdc0",
    emblem: "/emblems/security.png",
    emblemAlt: "Security Department insignia: a gray Foundation emblem enclosing a shield",
    environment: "/images/env/dept-security.jpg",
    environmentAlt: "Concept render of a facility security checkpoint with turnstile lanes and guards",
    guidelinesUrl: null,
    applicationUrl: null,
  },
  {
    slug: "mobile-task-forces",
    code: "MTF",
    name: "Mobile Task Forces",
    division: "combative",
    status: "active",
    recruitment: "open",
    summary:
      "The Mobile Task Forces are in charge of advanced security, along with elite protection and defense of Foundation sites. They are also tasked with responding to breaches and emergencies on-site.",
    brief: "Advanced security, breach response, and specialized operations.",
    responsibilities: [
      "Provide advanced security and elite site defense",
      "Respond to containment breaches and on-site emergencies",
      "Conduct specialized operations",
    ],
    units: [
      { designation: "Nu-7", name: "Hammer Down" },
      { designation: "Epsilon-11", name: "Nine-Tailed Fox" },
      { designation: "Alpha-1", name: "Red Right Hand" },
    ],
    accent: "#1f3a9e",
    accentText: "#8aa2ff",
    emblem: "/emblems/mobile-task-forces.png",
    emblemAlt: "Mobile Task Forces insignia: a dark blue Foundation emblem enclosing a raised fist",
    environment: "/images/env/dept-mobile-task-forces.jpg",
    environmentAlt: "Concept render of a Mobile Task Force squad in a staging bay under deep blue light",
    guidelinesUrl: null,
    applicationUrl: null,
  },
  {
    slug: "rapid-response",
    code: "RRT",
    name: "Rapid Response Team",
    division: "combative",
    status: "inactive",
    recruitment: "internal",
    summary:
      "The Rapid Response Team is a subsidiary of the Security Department & Mobile Task Forces. Considered as Experimental Combat Units of the Foundation, the Rapid Response Team serves as the Foundation's reinforcements and final line of defense.",
    brief: "Experimental combat unit and the Foundation's final line of defense.",
    responsibilities: [
      "Reinforce Foundation forces",
      "Serve as the final line of defense",
    ],
    entryProcess: "Internal selection within the Mobile Task Forces and Security Department.",
    accent: "#6e1630",
    accentText: "#d77a93",
    emblem: "/emblems/rapid-response.png",
    emblemAlt: "Rapid Response Team insignia: a burgundy Foundation emblem enclosing a skull over interwoven angular shapes",
    environment: "/images/env/dept-rapid-response.jpg",
    environmentAlt: "Concept render of a dormant armory with a single operator under a red lamp",
    guidelinesUrl: null,
    applicationUrl: null,
  },
  {
    slug: "scientific",
    code: "ScD",
    name: "Scientific Department",
    division: "civil",
    status: "active",
    recruitment: "open",
    summary:
      "The Scientific Department is responsible for researching, testing, and documenting SCP anomalies by conducting controlled experiments, analyzing anomalous properties, and advancing the Foundation's understanding of the anomalous.",
    brief: "Research, testing, and documentation of anomalies.",
    responsibilities: [
      "Research and test SCP anomalies",
      "Conduct controlled experiments",
      "Document and analyze anomalous properties",
    ],
    accent: "#b8860b",
    accentText: "#e5b84a",
    emblem: "/emblems/scientific.png",
    emblemAlt: "Scientific Department insignia: a gold Foundation emblem enclosing a magnifying glass and atom",
    environment: "/images/env/dept-scientific.jpg",
    environmentAlt: "Concept render of researchers observing a test chamber through glass under amber light",
    guidelinesUrl: null,
    applicationUrl: null,
  },
  {
    slug: "medical",
    code: "MD",
    name: "Medical Department",
    division: "civil",
    status: "active",
    recruitment: "open",
    summary:
      "The Medical Department is responsible for maintaining the physical and mental health of all Foundation Personnel and Class-D subjects by providing medical treatment, psychological assessments, and ensuring all staff are physically capable of conducting their tasks.",
    brief: "Physical and psychological care for personnel and Class-D subjects.",
    responsibilities: [
      "Provide medical treatment",
      "Conduct psychological assessments",
      "Ensure staff are fit to conduct their tasks",
    ],
    accent: "#7fbcb9",
    accentText: "#a9dad7",
    emblem: "/emblems/medical.png",
    emblemAlt: "Medical Department insignia: a light cyan Foundation emblem enclosing a snake and bowl",
    environment: "/images/env/dept-medical.jpg",
    environmentAlt: "Concept render of a clinical medical bay with beds under pale cyan light",
    guidelinesUrl: null,
    applicationUrl: null,
  },
  {
    slug: "intelligence",
    code: "IA",
    name: "Intelligence Agency",
    division: "civil",
    status: "active",
    recruitment: "open",
    summary:
      "The Intelligence Agency is responsible for the management of information, as well as the coordination of external affairs operations, alongside handling classified assignments beyond the purview of the Foundation.",
    brief: "Information management, external affairs, and classified assignments.",
    responsibilities: [
      "Manage Foundation information",
      "Coordinate external affairs operations",
      "Handle classified assignments",
    ],
    accent: "#e9767a",
    accentText: "#f2a3a5",
    emblem: "/emblems/intelligence.png",
    emblemAlt: "Intelligence Agency insignia: a coral Foundation emblem enclosing an eye",
    environment: "/images/env/dept-intelligence.jpg",
    environmentAlt: "Concept render of agents in a surveillance room lit by a wall of monitors",
    guidelinesUrl: null,
    applicationUrl: null,
  },
  {
    slug: "internal-security",
    code: "ISD",
    name: "Internal Security Department",
    division: "civil",
    status: "active",
    recruitment: "open",
    summary:
      "The Internal Security Department is responsible for upholding Foundation ordinances, policies, and laws, conducting covert investigations into allegations of corruption and collusion, and safeguarding the security and integrity of information within the Foundation.",
    brief: "Institutional integrity, investigations, and information security.",
    responsibilities: [
      "Uphold Foundation ordinances, policies, and laws",
      "Investigate allegations of corruption and collusion",
      "Safeguard the integrity of Foundation information",
    ],
    accent: "#8b0a0f",
    accentText: "#e0646a",
    emblem: "/emblems/internal-security.png",
    emblemAlt: "Internal Security Department insignia: a dark red Foundation emblem enclosing a shield and eye",
    environment: "/images/env/dept-internal-security.jpg",
    environmentAlt: "Concept render of archive stacks under controlled crimson light",
    guidelinesUrl: null,
    applicationUrl: null,
  },
  {
    slug: "chaos-insurgency",
    code: "CI",
    name: "Chaos Insurgency",
    division: "goi",
    status: "active",
    recruitment: "open",
    summary:
      "The Chaos Insurgency is one of the most prominent “antagonistic” groups present, characterized by its rogue, defiant nature. They are an active threat to Foundation facilities and the anomalies contained within.",
    brief: "A rogue organization that drives antagonistic roleplay against the Foundation.",
    responsibilities: [
      "Operate in opposition to the Foundation",
      "Create antagonistic roleplay scenarios",
    ],
    accent: "#8c1416",
    accentText: "#ff5a4e",
    emblem: "/emblems/chaos-insurgency.png",
    emblemAlt: "Chaos Insurgency insignia: a distressed Foundation emblem struck by three red diagonal arrows, ringed by a red inscription",
    environment: "/images/env/dept-chaos-insurgency.jpg",
    environmentAlt: "Concept render of insurgents moving through a breached wall in red light",
    guidelinesUrl: null,
    applicationUrl: null,
  },
];

export function getDepartment(slug: string) {
  return departments.find((d) => d.slug === slug);
}

export function departmentsByDivision() {
  return (Object.keys(divisions) as Division[]).map((division) => ({
    division,
    ...divisions[division],
    items: departments.filter((d) => d.division === division),
  }));
}

/**
 * Site-416 Code of Ethics — transcribed from the official document
 * "[PR] Site-416 I Code of Ethics" (PUBLIC, published 28 November 2026).
 * The PDF in /public/documents is the authoritative version.
 */

export interface Rule {
  id: string;
  text: string;
  notes?: string[];
  penalty: string;
}

export const coe = {
  title: "Site-416 Code of Ethics",
  classification: "Public",
  distributedBy: "Distributed by the Server Administration",
  published: "28 November 2026",
  updated: "28 November 2026",
  officializedBy: ["ExiledMyth, Head Manager", "Expiredtea, Server Administrator"],

  purpose: [
    "The following information serves to regulate and give guidance to the Foundation and its day-to-day operations. The enforcement of the Code of Ethics rests on the Enforcement Tactical Division of the Internal Security Department, giving its personnel full authority over the document and its contents. As such, ETD & Server Administration has full jurisdiction to amend this document should it hinder the Foundation’s growth and profit.",
    "Class-D are exempt from the following regulations. Department guidelines take precedence over the Code of Ethics; thus, any restrictions or permissions stated in departmental guidelines shall overrule the Code of Ethics. Overseers and Site Directors are exempt from the Code of Ethics.",
  ],

  infractions: [
    {
      name: "Citation",
      description: "Any disturbance on-site.",
      punishment:
        "A verbal warning and a minor infraction if actions are continued. Citations with a variable amount are decided by the Enforcement Tactical Division based on severity.",
    },
    {
      name: "Minor Infraction",
      description: "A considerable disturbance on-site.",
      punishment: "A varying Class-E sentence per infraction committed + Citation.",
    },
    {
      name: "Major Infraction",
      description: "A massive disturbance on-site.",
      punishment:
        "A varying Class-E sentence and demotion in clearance/department removal. If 5 or more are committed OR if treason is committed to a certain extent, Department Removal/Foundation Blacklist may be considered.",
    },
  ],
  infractionNotes:
    "Most CoE violations will not result in a Major Infraction unless the violations impact the roleplay of the session overall and is not sanctioned under an authorized event nor staff’s permission. This discretion is granted to ETD Personnel.",

  conduct: [
    {
      section: "§1 — Foundation Personnel",
      intro:
        "The Code of Conduct is a standard set of rules that applies to all foundation personnel (O5/SiD exempt) who are on-site at all times. It is important for all staff to understand this section to know what is expected while on-site.",
      rules: [
        { id: "S-1 | 1", text: "Foundation staff shall not harass, threaten, or otherwise discriminate against other members of the foundation.", notes: ["This applies on-site and off-site in anything publicly related to 416, such as a chat in a department, as well as in foundation staff DMs."], penalty: "Major Infraction" },
        { id: "S-1 | 2", text: "Foundation staff may not intentionally speak nor act maliciously about or disrespect any members of the foundation.", notes: ["This applies on-site and off-site in anything publicly related to 416, such as a public/general chat in a department, as well as in foundation personnel DMs. The severity of punishment depends on the level of disrespect."], penalty: "Citation / Minor Infraction" },
        { id: "S-1 | 3", text: "Foundation staff should maintain appropriate and professional behavior on site. This includes using the radio responsibly.", notes: ["Radio misuse includes, but is not limited to; spamming, providing false information, or intentionally misleading others."], penalty: "Citation" },
        { id: "S-1 | 4", text: "All orders given by the Overseer Council must be followed.", notes: ["Orders to break the Code of Ethics given by Site Directors are not to be followed."], penalty: "Citation" },
        { id: "S-1 | 5", text: "Foundation staff should not intend to cause or do harm to other personnel outside of self-defense. Combative personnel are no exception, unless they are terminating personnel who are insane or affected by an anomaly.", notes: ["Self-defense is the immediate response to an active threat of serious harm towards oneself or those nearby who are defenseless, and when there is no reasonable alternative available."], penalty: "Major Infraction" },
        { id: "S-1 | 6", text: "Civilian personnel should not brandish (equip) a weapon unless in correspondence with S-1 | 5.", notes: ["Can be elevated to Minor Infraction if done intentionally, to threaten while aiming at someone, etc."], penalty: "Citation" },
        { id: "S-1 | 7", text: "Foundation staff must show identification to the Enforcement Tactical Division, as well as to combative and executive personnel, upon request.", penalty: "Citation" },
        { id: "S-1 | 8", text: "Foundation staff are to display their identification at all times. Personnel are not to dispose of or swap their identification with other personnel.", notes: ["Combatants are exempt from providing identification while performing duties unless requested by ISD/IA/ETD."], penalty: "Citation" },
        { id: "S-1 | 9", text: "Foundation staff must maintain a professional appearance. Skin tones and accessories may not resemble those under the effect of an SCP, such as a dark green skin tone (SCP-008-1), wearing a replica of SCP-035.", notes: ["Accessories may not clip nor cover a user’s identification nor be of significant distraction.", "Cosmetics or avatars depicting real world political figures, movements, or ongoing conflicts are not permitted."], penalty: "Citation" },
        { id: "S-1 | 10", text: "Foundation staff shall not interfere with the jurisdiction or assignments of other staff.", notes: ["Interfering with the Mobile Task Force’s containment will result in termination."], penalty: "Minor Infraction / Citation" },
        { id: "S-1 | 11", text: "Foundation staff shall not knowingly influence or encourage other foundation personnel to break the Code of Ethics.", penalty: "Minor Infraction" },
        { id: "S-1 | 12", text: "Foundation staff may not abuse loopholes in any of the rules found in the Code of Ethics.", penalty: "Minor Infraction" },
        { id: "S-1 | 13", text: "Foundation staff are prohibited from wasting, damaging, and misusing all foundation resources, equipment, and assets. This includes, but is not limited to: excessive usage/retrieval of medical supplies, destroying foundation property, misusing fire extinguishers and recklessly discarding rations/medical supplies/ammunition.", notes: ["Exceptions granted towards combatives and medical staff during emergencies."], penalty: "Citation / Minor Infraction" },
        { id: "S-1 | 14", text: "Foundation staff must follow traffic laws. Parking well, driving safely, and being mindful of your surroundings while operating a motor vehicle is mandatory.", notes: ["If multiple vehicles can fit within parking lines without blocking another vehicle in, it is legal."], penalty: "Citation" },
        { id: "S-1 | 15", text: "Civilian personnel are prohibited from searching or looting any bodies. Instead, they are obligated to report the body to a combative personnel, whether directly or through the radio.", notes: ["Combative personnel are exempt."], penalty: "Citation" },
      ] as Rule[],
    },
    {
      section: "§2 — Test Subjects",
      rules: [
        { id: "S-2 | 1", text: "When Class-D personnel are observed outside of the Class-D Containment Zone unaccompanied, civilian personnel are to immediately report their location through radio.", penalty: "Citation" },
        { id: "S-2 | 2", text: "Class-D personnel are to be protected from unwarranted and unnecessary harm. Tests are exempt as long as there is a valid rationale. The use of force against Class-D subjects is only permitted in accordance with the definition of self-defense mentioned in S-1 | 5, or if the Class-D is intruding into a spawn area.", notes: ["The boundaries of any particular spawn will be decided case by case."], penalty: "Citation / Minor Infraction" },
        { id: "S-2 | 3", text: "ISD Personnel are not to be dismissed from spectating Class-D events (tests, checkups, etc.) unless the host is an HR+. ETD is excluded from this clause.", penalty: "Citation" },
        { id: "S-2 | 4", text: "Combatants may not ignore requests for Class-D from departmental personnel unless there are frequent riots within the Class-D Containment Zone, containment breaches, or a clear lack of Security Personnel in accordance with departmental guidelines. Escort requests must be either accepted or denied in the order in which they were requested.", penalty: "Citation" },
        { id: "S-2 | 5", text: "Class-Ds found carrying contraband will be terminated immediately.", notes: ["Exceptions granted with permission from testers."], penalty: "Minor Infraction" },
        { id: "S-2 | 6", text: "Civilian personnel are not to interfere with operations within the Class-D Containment Zone or events otherwise involving Class-D personnel.", penalty: "Minor Infraction" },
        { id: "S-2 | 7", text: "Class-D personnel should not be escorted outside of the facility unless with SiD+ supervision.", penalty: "Major Infraction" },
        { id: "S-2 | 8", text: "Foundation staff will not assist Class-D personnel by any means, whether through monetary, informational, or direct means.", notes: ["Exceptions granted for testing/checkup, likewise with compensation for cooperation for such events."], penalty: "Minor / Major Infraction" },
        { id: "S-2 | 9", text: "Foundation staff are prohibited from interacting with Class-E personnel. This includes testing, checkups, or any other foundation events that include Class-D personnel.", notes: ["Combative personnel are permitted to interact with Class-E personnel only if issuing orders or terminating them outside of high-risk containment.", "Ethics Committee members are permitted to interact with Class-E personnel when administering a fine corresponding to the Class-E sentence."], penalty: "Major Infraction" },
        { id: "S-2 | 10", text: "Class-E personnel found outside of their Cell Block are to be terminated.", notes: ["Class-E personnel are only allowed outside of their cell block when being escorted by an SD to receive an appeal reading with the Enforcement Tactical Division."], penalty: "Citation" },
        { id: "S-2 | 11", text: "Civilian personnel are to avoid creating or seeking confrontation with CDN/CDs where possible. Instead, you must report their location over the radio.", penalty: "Citation" },
      ] as Rule[],
    },
    {
      section: "§3 — General Interaction",
      rules: [
        { id: "S-3 | 1", text: "Foundation staff may not enter sectors or areas where they lack the appropriate clearance to enter. Personnel will be punished for loitering around gates or doors they are unauthorized to enter.", notes: ["This includes the ventilation systems except for combatives acting in accordance with their guidelines.", "Also includes SCP containment chambers unless it is part of your duties or to avoid combat or breached SCPs."], penalty: "Minor Infraction / Citation" },
        { id: "S-3 | 2", text: "Foundation staff should not assist unauthorized sector entry unless for test escorting purposes.", penalty: "Minor Infraction" },
        { id: "S-3 | 3", text: "Exiting the facility should only be done with authorization from the Mobile Task Forces and with a minimum Level-3 clearance.", penalty: "Minor Infraction" },
        { id: "S-3 | 4", text: "Foundation staff are prohibited from breaching or interacting with any SCP. Upon finding a breached non-hostile item SCP, you must report it to MTF along with your current location and must watch the SCP until MTF has arrived.", notes: ["This excludes “friendly” SCPs such as SCP-999, and personnel ranked Level-4+ may release SCP-999 from containment.", "Those who become infected with SCP-008/409 and convert into an SCP-008/409 instance are no longer considered Foundation personnel. Once converted, they are explicitly permitted and encouraged to engage in hostile behavior."], penalty: "Major Infraction" },
        { id: "S-3 | 5", text: "Foundation staff who encounter any breached SCP are to remain distant and report it immediately. Intentional false reports will result in a citation.", notes: ["This rule does not apply to SCP-999."], penalty: "Minor Infraction" },
        { id: "S-3 | 6", text: "Civilian personnel are prohibited from entering sectors that are under lockdown.", penalty: "Minor Infraction" },
        { id: "S-3 | 7", text: "When a riot occurs, all civilian personnel must return to Sector-1, Spawns or report to an evacuation shelter until the riot is over.", penalty: "Minor Infraction" },
      ] as Rule[],
    },
  ],

  protocols: [
    { code: "Code Green", name: "All Clear", text: "The standard operational protocol, indicating that no emergency is in progress. Combative Personnel withhold authority within their own operational sector. Civil Personnel are permitted to conduct scientific/medical events.", activatedBy: "N/A" },
    { code: "Code Yellow", name: "Active Threat", text: "Declared when Class-D Containment becomes unstable and Security Personnel are struggling to take back control. Civil Personnel are to withhold from conducting scientific/medical events. Active events may continue as normal.", activatedBy: "Combative Personnel" },
    { code: "Code Orange", name: "Breakout", text: "Declared once Class-D Personnel have overrun the Class-D Containment Zone. This declaration means that a Class-D riot is underway. All Class-D personnel are considered Kill on Sight. All Combative Personnel are required to terminate any ongoing tests and Class-D involved. Civil Personnel are to evacuate to an evacuation shelter or spawn. Medical Personnel may assist during riots and are exempted.", activatedBy: "Combative Personnel" },
    { code: "Code Purple", name: "Infiltration", text: "Declared when an increased presence of Hostile GOI Personnel is spotted in the facility. All Events are to be halted and held until the code purple is called off. Civil Personnel may still roam, however should maintain caution. ScD/MD personnel should not attempt to host events during this.", activatedBy: null },
    { code: "Code Black", name: "Severance", text: "Declared when the majority of the facility is compromised due to SCP Breaches, CD Rioters, Hostile Presence. Civil Events are to be halted and cancelled and all civil personnel should head to the nearest Evacuation Shelter.", activatedBy: "Combative Personnel" },
    { code: "Code White", name: "Pale Choir", text: "Declared when the facility is undergoing a self-destruct sequence with the Nuclear warheads. All Tests are to be cancelled and all personnel evacuated to the nearest Shelter or Helipad.", activatedBy: "N/A" },
  ],

  locations: [
    { name: "Class-D Containment Zone", text: "CDCZ serves as the Class-D Containment area, housing Class-D personnel and the Class-D Containment Zone. This area is under the jurisdiction of the Security Department.", notes: ["Task Forces should refer to internal guidelines about this location.", "All Task Forces may enter if Class-D Containment is understaffed."] },
    { name: "Administrative Complex", text: "The Administrative Complex is where Administrative Department Personnel and High Ranking Personnel spawn. This area is accessible to only L3 and above." },
    { name: "Facility Control Room", text: "The Facility Control Room is where the facility cameras and alarms are located. Combative Personnel, ISD & IA may enter freely. This area is under the joint jurisdiction of the Intelligence Agency & Internal Security Department." },
    { name: "Intelligence Wing / Interrogation Rooms", text: "The Intelligence Wing/Interrogation Room is utilised by members of the Intelligence Agency & Internal Security Department. Personnel are restricted from entering unless permitted." },
    { name: "General Containment Wing", text: "The General Containment Wing/Sector-2 houses all the SCPs available in Site-416. This area is under the joint jurisdiction of the Security Department & Mobile Task Forces." },
    { name: "Specialized Containment Wing", text: "The Specialized Containment Wing/Sector-3 is the general containment area for higher risk anomalies. The Mobile Task Forces hold full jurisdiction over the Specialized Containment Wing. Only the Mobile Task Forces and Security Level 4 with escort may enter freely." },
  ],
};

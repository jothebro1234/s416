import { site } from "@/content/site";
import type { OperationEvent } from "@/content/events";
import { eventEnd } from "./events";

const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

function description(e: OperationEvent) {
  const lines = [e.summary, "", ...e.details.map((d) => `- ${d}`), "", `Event page: ${site.url}/operations/${e.slug}`];
  if (site.links.discord) lines.push(`Discord: ${site.links.discord}`);
  return lines.join("\n");
}

export function googleCalendarUrl(e: OperationEvent) {
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: `${site.fullName}: ${e.title} (${e.kind})`,
    dates: `${stamp(new Date(e.start))}/${stamp(eventEnd(e))}`,
    details: description(e),
    location: "Roblox",
  });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

/** Fold lines longer than 75 octets per RFC 5545. */
function fold(line: string) {
  const out: string[] = [];
  let rest = line;
  while (rest.length > 74) {
    out.push(rest.slice(0, 74));
    rest = " " + rest.slice(74);
  }
  out.push(rest);
  return out.join("\r\n");
}

export function icsFor(e: OperationEvent) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Site-416 Professional Roleplay//Operations//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${e.slug}@site-416`,
    `DTSTAMP:${stamp(new Date(e.start))}`,
    `DTSTART:${stamp(new Date(e.start))}`,
    `DTEND:${stamp(eventEnd(e))}`,
    `SUMMARY:${esc(`${site.fullName}: ${e.title} (${e.kind})`)}`,
    `DESCRIPTION:${esc(description(e))}`,
    "LOCATION:Roblox",
    `URL:${site.url}/operations/${e.slug}`,
    e.statusOverride === "cancelled" ? "STATUS:CANCELLED" : "STATUS:CONFIRMED",
    "BEGIN:VALARM",
    "TRIGGER:-PT30M",
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc(`${e.title} begins in 30 minutes`)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}

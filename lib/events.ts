import { events, type EventStatus, type OperationEvent } from "@/content/events";

export function eventEnd(e: OperationEvent) {
  return new Date(Date.parse(e.start) + e.durationMinutes * 60_000);
}

/** Resolve an event's state at a given moment. Staff overrides always win. */
export function resolveStatus(e: OperationEvent, now: number): EventStatus {
  if (e.statusOverride) return e.statusOverride;
  const start = Date.parse(e.start);
  const end = start + e.durationMinutes * 60_000;
  if (now < start) return "scheduled";
  if (now < end) return "live";
  return "completed";
}

const byStart = (a: OperationEvent, b: OperationEvent) => Date.parse(a.start) - Date.parse(b.start);

/** Events that have not finished and are not cancelled, soonest first. */
export function upcomingEvents(now: number) {
  return events
    .filter((e) => {
      const s = resolveStatus(e, now);
      return s === "scheduled" || s === "live";
    })
    .sort(byStart);
}

export function pastEvents(now: number) {
  return events
    .filter((e) => resolveStatus(e, now) === "completed")
    .sort((a, b) => byStart(b, a));
}

export function cancelledEvents(now: number) {
  return events.filter((e) => resolveStatus(e, now) === "cancelled").sort(byStart);
}

/**
 * Event chosen for the homepage before the visitor's clock is known (server render):
 * the soonest event that is not overridden to completed/cancelled.
 */
export function featuredCandidate() {
  return [...events]
    .filter((e) => e.statusOverride !== "completed" && e.statusOverride !== "cancelled")
    .sort(byStart)
    .find((e) => Date.parse(e.start) + e.durationMinutes * 60_000 > BUILD_TIME) ?? null;
}

/** Fixed at module load (build time for static pages); refined on the client. */
const BUILD_TIME = Number(process.env.NEXT_PUBLIC_BUILD_TIME) || Date.now();

export const statusLabel: Record<EventStatus, string> = {
  scheduled: "Scheduled",
  live: "Live now",
  completed: "Completed",
  cancelled: "Cancelled",
};

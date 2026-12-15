"use client";
import type { OperationEvent } from "@/content/events";
import { useNow } from "@/lib/use-now";
import { resolveStatus } from "@/lib/events";
import { Countdown } from "./countdown";
import { Action } from "@/components/ui/action";

/** The live heart of an event page: countdown, live call-to-action, or closing note. */
export function EventState({ event }: { event: OperationEvent }) {
  const now = useNow();
  const s = now === null ? event.statusOverride ?? "scheduled" : resolveStatus(event, now);

  if (s === "scheduled") {
    return (
      <div>
        <p className="meta mb-3 text-current/60">Begins in</p>
        <Countdown event={event} size="xl" />
      </div>
    );
  }
  if (s === "live") {
    return (
      <div>
        <Countdown event={event} size="xl" />
        <div className="mt-8 flex flex-wrap gap-3">
          <Action href={event.livestreamUrl} pendingLabel="Stream link in the Discord">Watch the livestream</Action>
          <Action href={event.robloxSessionUrl} variant="ghost" pendingLabel="Server link shared in the Discord">Join the session</Action>
        </div>
      </div>
    );
  }
  if (s === "cancelled") {
    return (
      <div className="max-w-xl">
        <p className="display text-[clamp(3rem,7vw,6rem)] text-current/50">Cancelled</p>
        <p className="mt-4 text-current/70">This operation will not take place. Watch the Discord for a rescheduled date.</p>
      </div>
    );
  }
  return (
    <div className="max-w-xl">
      <p className="display text-[clamp(3rem,7vw,6rem)] text-current/50">Concluded</p>
      <p className="mt-4 text-current/70">This operation has ended. Recordings and photography are filed in the community archive.</p>
      <div className="mt-6"><Action href="/archive" variant="line">Open the archive</Action></div>
    </div>
  );
}

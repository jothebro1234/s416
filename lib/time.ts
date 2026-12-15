/** Formatting helpers built on Intl.DateTimeFormat. */

export function fmt(date: Date, opts: Intl.DateTimeFormatOptions, timeZone?: string) {
  return new Intl.DateTimeFormat("en-GB", { ...opts, timeZone }).format(date);
}

export const utcParts = (d: Date) => ({
  weekday: fmt(d, { weekday: "long" }, "UTC"),
  weekdayShort: fmt(d, { weekday: "short" }, "UTC"),
  day: fmt(d, { day: "2-digit" }, "UTC"),
  month: fmt(d, { month: "long" }, "UTC"),
  monthShort: fmt(d, { month: "short" }, "UTC").toUpperCase(),
  year: fmt(d, { year: "numeric" }, "UTC"),
  time: fmt(d, { hour: "2-digit", minute: "2-digit", hour12: false }, "UTC"),
});

export function localParts(d: Date) {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const tzName =
    new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "short" })
      .formatToParts(d)
      .find((p) => p.type === "timeZoneName")?.value ?? tz;
  return {
    tz,
    tzName,
    tzCity: tz.split("/").pop()?.replace(/_/g, " ") ?? tz,
    weekday: new Intl.DateTimeFormat(undefined, { weekday: "long" }).format(d),
    date: new Intl.DateTimeFormat(undefined, { day: "numeric", month: "long" }).format(d),
    time: new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" }).format(d),
  };
}

/** Split a duration (ms) into days/hours/minutes/seconds. */
export function splitDuration(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

export const pad = (n: number) => String(n).padStart(2, "0");

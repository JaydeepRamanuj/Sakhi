/**
 * Pure scheduling helpers for the push tick (04-architecture §6).
 * The tick runs every 30 minutes; a subscription is due when its HH:mm falls in
 * [now, now + window) in its own timezone.
 */

export const TIME_RE = /^([01]\d|2[0-3]):(00|30)$/;

export function isValidTimeZone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/** Local wall-clock parts of `now` in `tz`. */
export function localParts(now: Date, tz: string): { date: string; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

export function isDue(time: string, tz: string, now: Date, windowMinutes = 30): boolean {
  const m = TIME_RE.exec(time);
  if (!m) return false;
  const target = Number(m[1]) * 60 + Number(m[2]);
  const { minutes } = localParts(now, tz);
  // Allow a small early slack (cron can fire a minute or two late or early).
  const start = minutes - 2;
  const end = minutes + windowMinutes - 2;
  return (target >= start && target < end) || (target + 1440 >= start && target + 1440 < end);
}

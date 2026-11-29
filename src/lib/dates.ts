import { addDays, differenceInCalendarDays, format } from "date-fns";

/** A local calendar day, `YYYY-MM-DD`. */
export type ISODay = string;

const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Parse `YYYY-MM-DD` as a *local* date (never use `new Date(str)`, which parses as UTC). */
export function parseDay(day: ISODay): Date {
  const m = ISO_RE.exec(day);
  if (!m) throw new Error(`Invalid day: ${day}`);
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

export function isISODay(value: unknown): value is ISODay {
  if (typeof value !== "string" || !ISO_RE.test(value)) return false;
  const d = parseDay(value);
  return toDay(d) === value;
}

export function toDay(date: Date): ISODay {
  return format(date, "yyyy-MM-dd");
}

export function today(now: Date = new Date()): ISODay {
  return toDay(now);
}

export function addDaysTo(day: ISODay, n: number): ISODay {
  return toDay(addDays(parseDay(day), n));
}

/** `b - a` in whole calendar days. */
export function daysBetween(a: ISODay, b: ISODay): number {
  return differenceInCalendarDays(parseDay(b), parseDay(a));
}

export function compareDays(a: ISODay, b: ISODay): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Inclusive list of days from `start` to `end`. */
export function dayRange(start: ISODay, end: ISODay): ISODay[] {
  const out: ISODay[] = [];
  const n = daysBetween(start, end);
  for (let i = 0; i <= n; i++) out.push(addDaysTo(start, i));
  return out;
}

export function isBetween(day: ISODay, start: ISODay, end: ISODay): boolean {
  return day >= start && day <= end;
}

/** "Dec 3" */
export function formatShort(day: ISODay): string {
  return format(parseDay(day), "MMM d");
}

/** "Dec 3 – 7" or "Nov 29 – Dec 3" */
export function formatRange(start: ISODay, end: ISODay): string {
  const s = parseDay(start);
  const e = parseDay(end);
  if (start === end) return format(s, "MMM d");
  if (s.getMonth() === e.getMonth()) return `${format(s, "MMM d")} – ${format(e, "d")}`;
  return `${format(s, "MMM d")} – ${format(e, "MMM d")}`;
}

/** "Saturday, Nov 29" */
export function formatLong(day: ISODay): string {
  return format(parseDay(day), "EEEE, MMM d");
}

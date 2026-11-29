import { addDaysTo, daysBetween, dayRange, type ISODay } from "@/lib/dates";

/** Implements docs/specs/02-prediction.md. Pure: no I/O, no clock. */

export type PeriodInput = { startDate: ISODay; endDate?: ISODay | null };

export type PredictionSettings = {
  usualCycleLength: number;
  usualPeriodLength: number;
  reminderDaysBefore: number;
};

export type Confidence = "early" | "low" | "good";
export type CycleStatus = "none" | "period" | "soon" | "window" | "late" | "normal";
export type Phase = "menstrual" | "follicular" | "ovulatory" | "luteal";

export type Prediction = {
  hasData: boolean;
  lastStart: ISODay | null;
  cycleDay: number | null;
  cycleLength: number;
  periodLength: number;
  nextStart: ISODay | null;
  rangeStart: ISODay | null;
  rangeEnd: ISODay | null;
  spread: number;
  confidence: Confidence;
  status: CycleStatus;
  daysUntil: number | null;
  daysLate: number | null;
  phase: Phase | null;
  /** Day number within the current period (1-based) when status is "period". */
  periodDay: number | null;
  /** Days of the next predicted period, for the calendar. */
  predictedDays: ISODay[];
  /** Whether the most recent period is still open (no end date, not auto-closed). */
  openPeriod: boolean;
};

export const DEFAULT_SETTINGS: PredictionSettings = {
  usualCycleLength: 28,
  usualPeriodLength: 5,
  reminderDaysBefore: 2,
};

const MIN_CYCLE = 15;
const MAX_CYCLE = 60;
const HISTORY = 6;

export function median(values: number[]): number {
  if (values.length === 0) return NaN;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

/** Population standard deviation. */
export function stddev(values: number[]): number {
  if (values.length === 0) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const v = values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length;
  return Math.sqrt(v);
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export function sortPeriods<T extends PeriodInput>(periods: T[]): T[] {
  return [...periods].sort((a, b) => (a.startDate < b.startDate ? -1 : a.startDate > b.startDate ? 1 : 0));
}

/** Valid cycle lengths between consecutive starts (most recent last). */
export function cycleLengths(periods: PeriodInput[]): number[] {
  const sorted = sortPeriods(periods);
  const out: number[] = [];
  for (let i = 1; i < sorted.length; i++) {
    const len = daysBetween(sorted[i - 1].startDate, sorted[i].startDate);
    if (len >= MIN_CYCLE && len <= MAX_CYCLE) out.push(len);
  }
  return out;
}

export function periodLengths(periods: PeriodInput[]): number[] {
  return sortPeriods(periods)
    .filter((p) => p.endDate)
    .map((p) => daysBetween(p.startDate, p.endDate as ISODay) + 1)
    .filter((n) => n >= 1 && n <= 14);
}

/** Effective end of a period for display/prediction (auto-closes open periods). */
export function effectiveEnd(p: PeriodInput, periodLength: number, today: ISODay): ISODay {
  if (p.endDate) return p.endDate;
  const autoClose = addDaysTo(p.startDate, Math.max(10, periodLength + 3) - 1);
  return today < autoClose ? today : autoClose;
}

function phaseFor(cycleDay: number, cycleLength: number, periodLength: number): Phase {
  if (cycleDay <= periodLength) return "menstrual";
  const ovulationStart = Math.max(periodLength + 1, cycleLength - 15);
  if (cycleDay < ovulationStart) return "follicular";
  if (cycleDay < ovulationStart + 3) return "ovulatory";
  return "luteal";
}

export function predict(
  periods: PeriodInput[],
  today: ISODay,
  settings: Partial<PredictionSettings> = {},
): Prediction {
  const s = { ...DEFAULT_SETTINGS, ...settings };
  const sorted = sortPeriods(periods).filter((p) => p.startDate <= today);

  const lengths = cycleLengths(sorted).slice(-HISTORY);
  const pLengths = periodLengths(sorted).slice(-HISTORY);

  const cycleLength = lengths.length ? Math.round(median(lengths)) : s.usualCycleLength;
  const periodLength = pLengths.length ? Math.round(median(pLengths)) : s.usualPeriodLength;
  const spread = lengths.length >= 2 ? clamp(Math.round(stddev(lengths)), 1, 7) : 3;

  const base: Prediction = {
    hasData: false,
    lastStart: null,
    cycleDay: null,
    cycleLength,
    periodLength,
    nextStart: null,
    rangeStart: null,
    rangeEnd: null,
    spread,
    confidence: "early",
    status: "none",
    daysUntil: null,
    daysLate: null,
    phase: null,
    periodDay: null,
    predictedDays: [],
    openPeriod: false,
  };

  if (sorted.length === 0) return base;

  const last = sorted[sorted.length - 1];
  const lastStart = last.startDate;
  const cycleDay = daysBetween(lastStart, today) + 1;

  // Is today inside the most recent period?
  const lastEnd = effectiveEnd(last, periodLength, today);
  const autoClose = addDaysTo(lastStart, Math.max(10, periodLength + 3) - 1);
  const openPeriod = !last.endDate && today <= autoClose;
  const inPeriod = today >= lastStart && today <= lastEnd && (openPeriod || !!last.endDate);

  let nextStart = addDaysTo(lastStart, cycleLength);
  let rolled = false;
  // She probably missed logging a whole cycle: roll forward.
  while (daysBetween(nextStart, today) > spread + cycleLength * 0.5) {
    nextStart = addDaysTo(nextStart, cycleLength);
    rolled = true;
  }

  const rangeStart = addDaysTo(nextStart, -spread);
  const rangeEnd = addDaysTo(nextStart, spread);

  let confidence: Confidence = "good";
  if (lengths.length < 2) confidence = "early";
  else if (spread >= 5 || rolled) confidence = "low";
  if (rolled && confidence === "good") confidence = "low";

  let status: CycleStatus;
  if (inPeriod) status = "period";
  else if (today > rangeEnd) status = "late";
  else if (today >= rangeStart) status = "window";
  else if (daysBetween(today, rangeStart) <= s.reminderDaysBefore) status = "soon";
  else status = "normal";

  // Roll-forward only applies when she is not merely "late" — late is shown until the
  // cycle is clearly missed (handled by the roll above).
  const daysUntil = daysBetween(today, nextStart);
  const daysLate = status === "late" ? daysBetween(rangeEnd, today) : null;

  const phaseDay = rolled ? daysBetween(addDaysTo(nextStart, -cycleLength), today) + 1 : cycleDay;

  return {
    hasData: true,
    lastStart,
    cycleDay,
    cycleLength,
    periodLength,
    nextStart,
    rangeStart,
    rangeEnd,
    spread,
    confidence,
    status,
    daysUntil,
    daysLate,
    phase: status === "period" ? "menstrual" : phaseFor(phaseDay, cycleLength, periodLength),
    periodDay: status === "period" ? cycleDay : null,
    predictedDays: dayRange(nextStart, addDaysTo(nextStart, periodLength - 1)),
    openPeriod,
  };
}

/** All logged period days (with open periods auto-closed), for the calendar. */
export function loggedPeriodDays(periods: PeriodInput[], today: ISODay, periodLength: number): Set<ISODay> {
  const set = new Set<ISODay>();
  for (const p of periods) {
    if (p.startDate > today) continue;
    for (const d of dayRange(p.startDate, effectiveEnd(p, periodLength, today))) set.add(d);
  }
  return set;
}

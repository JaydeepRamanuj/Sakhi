import { addDaysTo, dayRange, type ISODay } from "@/lib/dates";
import type { Prediction } from "@/lib/cycle/predict";

/**
 * The "notification plan" (04-architecture §6). The app writes it locally whenever data
 * changes; the service worker reads it when a content-free push arrives and decides
 * what to say. It never leaves the device.
 */
export type NotificationPlan = {
  v: 1;
  generatedAt: string;
  soonDays: ISODay[];
  periodDays: ISODay[];
  checkedInDays: ISODay[];
  periodSoon: boolean;
  detailed: boolean;
};

export const PLAN_CACHE = "sakhi-plan";
export const PLAN_URL = "/__sakhi/plan.json";

export function buildPlan(input: {
  prediction: Prediction | null;
  today: ISODay;
  reminderDaysBefore: number;
  checkedInDays: ISODay[];
  periodSoon: boolean;
  detailed: boolean;
}): NotificationPlan {
  const { prediction: p, today } = input;
  const soon = new Set<ISODay>();
  const period = new Set<ISODay>();

  if (p?.hasData && p.rangeStart && p.nextStart) {
    // Next two cycles, so reminders still work if the app isn't opened for a while.
    for (let k = 0; k < 2; k++) {
      const shift = k * p.cycleLength;
      const from = addDaysTo(p.rangeStart, shift - input.reminderDaysBefore);
      const to = addDaysTo(p.nextStart, shift);
      for (const d of dayRange(from, to)) if (d >= today) soon.add(d);
    }
    if (p.status === "period" && p.lastStart) {
      const end = addDaysTo(p.lastStart, Math.max(p.periodLength, 3) - 1);
      if (end >= today) for (const d of dayRange(today, end)) period.add(d);
    }
  }
  for (const d of period) soon.delete(d);

  return {
    v: 1,
    generatedAt: new Date().toISOString(),
    soonDays: [...soon].sort(),
    periodDays: [...period].sort(),
    checkedInDays: input.checkedInDays,
    periodSoon: input.periodSoon,
    detailed: input.detailed,
  };
}

export async function writePlan(plan: NotificationPlan): Promise<void> {
  if (typeof caches === "undefined") return;
  const cache = await caches.open(PLAN_CACHE);
  await cache.put(
    PLAN_URL,
    new Response(JSON.stringify(plan), { headers: { "content-type": "application/json" } }),
  );
}

export async function clearPlan(): Promise<void> {
  if (typeof caches === "undefined") return;
  await caches.delete(PLAN_CACHE);
}

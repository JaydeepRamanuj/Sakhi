import { describe, expect, it } from "vitest";
import { predict } from "@/lib/cycle/predict";
import { buildPlan } from "./plan";

const periods = [
  { startDate: "2026-09-01", endDate: "2026-09-05" },
  { startDate: "2026-09-29", endDate: "2026-10-03" },
  { startDate: "2026-10-27", endDate: "2026-10-31" },
];

describe("buildPlan", () => {
  it("marks reminder days before the predicted range, never in the past", () => {
    const today = "2026-11-15";
    const p = predict(periods, today); // next 2026-11-24 ± 1
    const plan = buildPlan({ prediction: p, today, reminderDaysBefore: 2, checkedInDays: [], periodSoon: true, detailed: false });
    expect(plan.soonDays[0]).toBe("2026-11-21");
    expect(plan.soonDays).toContain("2026-11-24");
    expect(plan.soonDays).not.toContain("2026-11-25");
    expect(plan.soonDays.every((d) => d >= today)).toBe(true);
    expect(plan.periodDays).toEqual([]);
  });

  it("marks remaining period days during a period", () => {
    const today = "2026-10-28";
    const p = predict([...periods.slice(0, 2), { startDate: "2026-10-27" }], today);
    const plan = buildPlan({ prediction: p, today, reminderDaysBefore: 2, checkedInDays: [today], periodSoon: true, detailed: true });
    expect(plan.periodDays[0]).toBe("2026-10-28");
    expect(plan.periodDays.at(-1)).toBe("2026-10-31");
    expect(plan.checkedInDays).toEqual([today]);
  });

  it("is empty without data", () => {
    const plan = buildPlan({ prediction: predict([], "2026-11-01"), today: "2026-11-01", reminderDaysBefore: 2, checkedInDays: [], periodSoon: true, detailed: false });
    expect(plan.soonDays).toEqual([]);
  });
});

import { describe, expect, it } from "vitest";
import { addDaysTo } from "@/lib/dates";
import { cycleLengths, loggedPeriodDays, median, predict, type PeriodInput } from "./predict";

/** Build periods from a first start and a list of cycle lengths. */
function series(first: string, lengths: number[], periodLen = 5): PeriodInput[] {
  const out: PeriodInput[] = [];
  let start = first;
  out.push({ startDate: start, endDate: addDaysTo(start, periodLen - 1) });
  for (const l of lengths) {
    start = addDaysTo(start, l);
    out.push({ startDate: start, endDate: addDaysTo(start, periodLen - 1) });
  }
  return out;
}

describe("predict", () => {
  it("T1: no periods → no data", () => {
    const p = predict([], "2026-11-29");
    expect(p.hasData).toBe(false);
    expect(p.status).toBe("none");
    expect(p.nextStart).toBeNull();
  });

  it("T2: one period uses usual cycle length, early confidence, spread 3", () => {
    const p = predict([{ startDate: "2026-11-10", endDate: "2026-11-14" }], "2026-11-20", {
      usualCycleLength: 30,
    });
    expect(p.nextStart).toBe("2026-12-10");
    expect(p.confidence).toBe("early");
    expect(p.spread).toBe(3);
    expect(p.rangeStart).toBe("2026-12-07");
    expect(p.rangeEnd).toBe("2026-12-13");
  });

  it("T3: regular 28-day cycles → spread 1, good confidence", () => {
    const periods = series("2026-08-10", [28, 28, 28]);
    const p = predict(periods, "2026-11-20");
    expect(p.cycleLength).toBe(28);
    expect(p.spread).toBe(1);
    expect(p.confidence).toBe("good");
    expect(p.nextStart).toBe(addDaysTo(periods[3].startDate, 28));
  });

  it("T4: irregular cycles use the median and stddev spread", () => {
    const periods = series("2026-03-01", [26, 33, 27, 30, 28, 31]);
    const last = periods[periods.length - 1].startDate;
    const p = predict(periods, addDaysTo(last, 10));
    expect(p.cycleLength).toBe(29);
    expect(p.spread).toBe(2);
    expect(p.nextStart).toBe(addDaysTo(last, 29));
  });

  it("T5: ignores a 90-day gap (forgotten log)", () => {
    const periods = series("2026-01-01", [28, 90, 28]);
    expect(cycleLengths(periods)).toEqual([28, 28]);
    expect(predict(periods, addDaysTo(periods[3].startDate, 5)).cycleLength).toBe(28);
  });

  it("T6: ignores a 5-day gap (double log)", () => {
    const periods = series("2026-01-01", [30, 5, 25]);
    expect(cycleLengths(periods)).toEqual([30, 25]);
  });

  it("T7: today inside an open period → period status, menstrual phase", () => {
    const periods: PeriodInput[] = [...series("2026-09-01", [28, 28]), { startDate: "2026-11-27" }];
    const p = predict(periods, "2026-11-29");
    expect(p.status).toBe("period");
    expect(p.phase).toBe("menstrual");
    expect(p.periodDay).toBe(3);
    expect(p.openPeriod).toBe(true);
  });

  it("T8: two days before the range → soon", () => {
    const periods = series("2026-09-01", [28, 28, 28]); // spread 1
    const p0 = predict(periods, "2026-11-24");
    const target = addDaysTo(p0.rangeStart!, -2);
    const p = predict(periods, target, { reminderDaysBefore: 2 });
    expect(p.status).toBe("soon");
    expect(predict(periods, addDaysTo(p0.rangeStart!, -3)).status).toBe("normal");
  });

  it("T8b: inside the range → window", () => {
    const periods = series("2026-09-01", [28, 28, 28]);
    const p0 = predict(periods, "2026-11-24");
    expect(predict(periods, p0.nextStart!).status).toBe("window");
  });

  it("T9: four days after range end → late by 4", () => {
    const periods = series("2026-09-01", [28, 28, 28]);
    const p0 = predict(periods, "2026-11-24");
    const p = predict(periods, addDaysTo(p0.rangeEnd!, 4));
    expect(p.status).toBe("late");
    expect(p.daysLate).toBe(4);
  });

  it("T10: missed logging a whole cycle → rolled forward, low confidence", () => {
    const periods = series("2026-06-01", [28, 28, 28]); // last start 2026-08-24
    const p = predict(periods, "2026-10-15");
    expect(p.nextStart! > "2026-10-15").toBe(true);
    expect(p.nextStart).toBe(addDaysTo("2026-08-24", 56));
    expect(p.confidence).toBe("low");
    expect(p.status).not.toBe("late");
  });

  it("T11: unsorted input gives the same result", () => {
    const periods = series("2026-06-01", [27, 29, 28, 30]);
    const shuffled = [periods[2], periods[0], periods[4], periods[1], periods[3]];
    expect(predict(shuffled, "2026-10-20")).toEqual(predict(periods, "2026-10-20"));
  });

  it("T12: counts days correctly across month and DST boundaries", () => {
    const periods = series("2026-03-03", [28]); // crosses EU/US DST changes
    expect(cycleLengths(periods)).toEqual([28]);
    expect(periods[1].startDate).toBe("2026-03-31");
    const p = predict(periods, "2026-04-02");
    expect(p.cycleDay).toBe(3);
    expect(p.nextStart).toBe("2026-04-28");
  });

  it("T13: period length is the median of closed periods", () => {
    const periods: PeriodInput[] = [
      { startDate: "2026-08-01", endDate: "2026-08-04" }, // 4
      { startDate: "2026-08-29", endDate: "2026-09-03" }, // 6
      { startDate: "2026-09-26", endDate: "2026-09-29" }, // 4
    ];
    const p = predict(periods, "2026-10-05", { usualPeriodLength: 7 });
    expect(p.periodLength).toBe(4);
    expect(p.predictedDays).toHaveLength(4);
  });

  it("phases follow the cycle", () => {
    const periods = series("2026-09-01", [28, 28, 28]); // last start 2026-11-24, len 5
    const last = "2026-11-24";
    expect(predict(periods, addDaysTo(last, 7)).phase).toBe("follicular"); // day 8
    expect(predict(periods, addDaysTo(last, 13)).phase).toBe("ovulatory"); // day 14
    expect(predict(periods, addDaysTo(last, 20)).phase).toBe("luteal"); // day 21
  });

  it("an open period auto-closes after 10 days", () => {
    const periods: PeriodInput[] = [{ startDate: "2026-11-01" }];
    expect(predict(periods, "2026-11-10").status).toBe("period");
    expect(predict(periods, "2026-11-12").status).not.toBe("period");
    expect(loggedPeriodDays(periods, "2026-11-20", 5).size).toBe(10);
  });

  it("future periods are ignored", () => {
    const p = predict([{ startDate: "2026-12-10" }], "2026-11-29");
    expect(p.hasData).toBe(false);
  });
});

describe("median", () => {
  it("handles odd and even lists", () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([4, 1, 2, 3])).toBe(2.5);
  });
});

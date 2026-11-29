import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { SakhiDB } from "./schema";
import {
  checkIn,
  deleteEverything,
  endPeriod,
  exportAll,
  FriendlyError,
  getSettings,
  listPeriods,
  startPeriod,
  togglePeriodDay,
  updatePeriod,
  updateSettings,
  upsertDayLog,
} from "./repo";

let db: SakhiDB;
let n = 0;
beforeEach(() => {
  db = new SakhiDB(`test-${n++}`);
});
afterEach(async () => {
  await db.delete();
});

const TODAY = "2026-11-29";

describe("periods", () => {
  it("starts and ends a period", async () => {
    await startPeriod("2026-11-25", TODAY, db);
    await endPeriod("2026-11-29", TODAY, db);
    const [p] = await listPeriods(db);
    expect(p.startDate).toBe("2026-11-25");
    expect(p.endDate).toBe("2026-11-29");
    expect(p.updatedAt).toBeGreaterThan(0);
  });

  it("rejects future start dates", async () => {
    await expect(startPeriod("2026-12-05", TODAY, db)).rejects.toBeInstanceOf(FriendlyError);
  });

  it("does not duplicate a period already open", async () => {
    await startPeriod("2026-11-27", TODAY, db);
    await startPeriod("2026-11-28", TODAY, db);
    expect(await listPeriods(db)).toHaveLength(1);
  });

  it("prevents overlapping edits", async () => {
    await startPeriod("2026-10-01", TODAY, db);
    await endPeriod("2026-10-05", TODAY, db);
    await startPeriod("2026-10-29", TODAY, db);
    await endPeriod("2026-11-02", TODAY, db);
    const [first] = await listPeriods(db);
    await expect(updatePeriod(first.id!, { endDate: "2026-10-30" }, TODAY, db)).rejects.toBeInstanceOf(FriendlyError);
  });

  it("toggles days: add, extend, split, remove", async () => {
    await togglePeriodDay("2026-11-10", TODAY, db);
    await togglePeriodDay("2026-11-11", TODAY, db);
    await togglePeriodDay("2026-11-12", TODAY, db);
    let ps = await listPeriods(db);
    expect(ps).toHaveLength(1);
    expect(ps[0]).toMatchObject({ startDate: "2026-11-10", endDate: "2026-11-12" });

    await togglePeriodDay("2026-11-11", TODAY, db); // split
    ps = await listPeriods(db);
    expect(ps.map((p) => [p.startDate, p.endDate])).toEqual([
      ["2026-11-10", "2026-11-10"],
      ["2026-11-12", "2026-11-12"],
    ]);

    await togglePeriodDay("2026-11-11", TODAY, db); // merge back
    ps = await listPeriods(db);
    expect(ps).toHaveLength(1);
    expect(ps[0]).toMatchObject({ startDate: "2026-11-10", endDate: "2026-11-12" });
  });
});

describe("day logs", () => {
  it("check-in keeps symptoms, replaces moods and appends notes", async () => {
    await upsertDayLog(TODAY, { symptoms: ["cramps"] }, db);
    await checkIn(TODAY, { moods: ["pain", "tired"], note: "rough morning" }, db);
    const log = await checkIn(TODAY, { moods: ["calm"], note: "better now" }, db);
    expect(log.moods).toEqual(["calm"]);
    expect(log.symptoms).toEqual(["cramps"]);
    expect(log.note).toBe("rough morning · better now");
  });

  it("caps moods at three", async () => {
    const log = await checkIn(TODAY, { moods: ["happy", "calm", "loved", "tired"] }, db);
    expect(log.moods).toHaveLength(3);
  });

  it("requires a mood", async () => {
    await expect(checkIn(TODAY, { moods: [] }, db)).rejects.toBeInstanceOf(FriendlyError);
  });
});

describe("settings & export", () => {
  it("merges settings with defaults", async () => {
    await updateSettings({ usualCycleLength: 31, notifications: { enabled: true } as never }, db);
    const s = await getSettings(db);
    expect(s.usualCycleLength).toBe(31);
    expect(s.notifications.enabled).toBe(true);
    expect(s.notifications.time).toBe("20:30");
  });

  it("export omits the PIN and delete clears everything", async () => {
    await updateSettings({ pinHash: "x", pinSalt: "y" }, db);
    await startPeriod("2026-11-20", TODAY, db);
    const file = await exportAll(db);
    expect(file.periods).toHaveLength(1);
    expect("pinHash" in file.settings).toBe(false);
    await deleteEverything(db);
    expect(await listPeriods(db)).toHaveLength(0);
    expect((await getSettings(db)).onboarded).toBe(false);
  });
});

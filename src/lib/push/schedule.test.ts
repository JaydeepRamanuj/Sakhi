import { describe, expect, it } from "vitest";
import { isDue, isValidTimeZone, localParts } from "./schedule";

describe("push schedule", () => {
  it("computes local parts in a timezone", () => {
    // 15:00 UTC = 20:30 in Kolkata
    const p = localParts(new Date("2026-11-29T15:00:00Z"), "Asia/Kolkata");
    expect(p.date).toBe("2026-11-29");
    expect(p.minutes).toBe(20 * 60 + 30);
  });

  it("is due inside the 30-minute window", () => {
    const now = new Date("2026-11-29T15:00:00Z"); // 20:30 IST
    expect(isDue("20:30", "Asia/Kolkata", now)).toBe(true);
    expect(isDue("21:00", "Asia/Kolkata", now)).toBe(false);
    expect(isDue("20:00", "Asia/Kolkata", now)).toBe(false);
  });

  it("tolerates a cron that fires a minute late", () => {
    const now = new Date("2026-11-29T15:01:30Z"); // 20:31 IST
    expect(isDue("20:30", "Asia/Kolkata", now)).toBe(true);
  });

  it("handles midnight wrap", () => {
    const now = new Date("2026-11-29T18:29:00Z"); // 23:59 IST
    expect(isDue("00:00", "Asia/Kolkata", now)).toBe(true);
  });

  it("rejects bad input", () => {
    expect(isDue("20:15", "Asia/Kolkata", new Date())).toBe(false);
    expect(isValidTimeZone("Not/AZone")).toBe(false);
    expect(isValidTimeZone("Asia/Kolkata")).toBe(true);
  });
});

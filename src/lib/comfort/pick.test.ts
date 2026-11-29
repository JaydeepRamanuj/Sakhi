import { describe, expect, it } from "vitest";
import { MESSAGES } from "@/content/messages";
import { MOOD_IDS } from "@/content/moods";
import { messageOfTheDay, pickMessage } from "./pick";

describe("comfort content", () => {
  it("ships at least 100 messages with unique ids", () => {
    expect(MESSAGES.length).toBeGreaterThanOrEqual(100);
    expect(new Set(MESSAGES.map((m) => m.id)).size).toBe(MESSAGES.length);
  });

  it("has at least 8 messages for every mood", () => {
    for (const mood of MOOD_IDS) {
      const n = MESSAGES.filter((m) => m.moods !== "any" && m.moods.includes(mood)).length;
      expect(n, mood).toBeGreaterThanOrEqual(8);
    }
  });
});

describe("pickMessage", () => {
  it("uses the highest-priority mood", () => {
    for (let i = 0; i < 20; i++) {
      const m = pickMessage({ moods: ["happy", "pain"], phase: null, seed: `s${i}` });
      expect(m.moods === "any" || m.moods.includes("pain")).toBe(true);
    }
  });

  it("avoids recently shown messages when possible", () => {
    const painIds = MESSAGES.filter((m) => m.moods !== "any" && m.moods.includes("pain")).map((m) => m.id);
    const keep = painIds[0];
    const recent = painIds.filter((id) => id !== keep);
    const m = pickMessage({ moods: ["pain"], phase: null, recent, seed: "x" });
    expect(recent).not.toContain(m.id);
  });

  it("never returns a phase-tagged message for a different phase", () => {
    for (let i = 0; i < 50; i++) {
      const m = pickMessage({ moods: ["tired"], phase: "follicular", seed: `t${i}` });
      if (m.phases) expect(m.phases).toContain("follicular");
    }
  });

  it("is deterministic for a seed", () => {
    expect(messageOfTheDay("2026-11-29", "luteal").id).toBe(messageOfTheDay("2026-11-29", "luteal").id);
  });

  it("falls back to general messages with no moods", () => {
    const m = pickMessage({ moods: [], phase: null, seed: "none" });
    expect(m.moods).toBe("any");
  });
});

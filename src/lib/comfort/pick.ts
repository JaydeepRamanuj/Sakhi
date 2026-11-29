import { MESSAGES, type ComfortMessage } from "@/content/messages";
import { primaryMood, type MoodId } from "@/content/moods";
import type { Phase } from "@/lib/cycle/predict";

/** Simple deterministic PRNG so the same seed gives the same pick (testable). */
export function seededRandom(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

export type PickOptions = {
  moods: readonly MoodId[];
  phase: Phase | null;
  /** Ids shown recently; avoided when possible. */
  recent?: readonly string[];
  seed: string;
  messages?: ComfortMessage[];
};

/**
 * Picks one comfort message (01-features F6):
 * primary mood → messages for that mood (phase-matching preferred) → avoid recent.
 * Falls back to "any" messages when nothing matches.
 */
export function pickMessage({ moods, phase, recent = [], seed, messages = MESSAGES }: PickOptions): ComfortMessage {
  const rnd = seededRandom(seed);
  const primary = primaryMood(moods);
  const recentSet = new Set(recent);

  const forMood = primary ? messages.filter((m) => m.moods !== "any" && m.moods.includes(primary)) : [];
  const general = messages.filter((m) => m.moods === "any");
  const phaseOk = (m: ComfortMessage) => !m.phases || (phase !== null && m.phases.includes(phase));

  const pools: ComfortMessage[][] = [
    forMood.filter((m) => phase && m.phases?.includes(phase) && !recentSet.has(m.id)),
    forMood.filter((m) => phaseOk(m) && !recentSet.has(m.id)),
    general.filter((m) => phaseOk(m) && !recentSet.has(m.id)),
    forMood.filter(phaseOk),
    general.filter(phaseOk),
    messages,
  ];

  // Prefer the phase-specific pool only some of the time so variety stays high.
  const usePhaseFirst = pools[0].length > 0 && rnd() < 0.5;
  const ordered = usePhaseFirst ? pools : pools.slice(1);
  const pool = ordered.find((p) => p.length > 0) ?? messages;
  return pool[Math.floor(rnd() * pool.length)];
}

/** Message for the home "comfort of the day" card: stable for a given day. */
export function messageOfTheDay(day: string, phase: Phase | null, moods: readonly MoodId[] = []): ComfortMessage {
  return pickMessage({ moods, phase, seed: `day:${day}` });
}

export const MOCHI_MOODS = [
  "happy",
  "calm",
  "love",
  "sleepy",
  "teary",
  "worried",
  "grumpy",
  "cosy",
  "cheer",
  "wave",
] as const;
export type MochiMood = (typeof MOCHI_MOODS)[number];

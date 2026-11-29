import type { MochiMood } from "@/components/mochi/types";

export const MOOD_IDS = [
  "happy",
  "calm",
  "loved",
  "tired",
  "sad",
  "emotional",
  "anxious",
  "irritable",
  "pain",
  "lonely",
] as const;
export type MoodId = (typeof MOOD_IDS)[number];

export type MoodDef = {
  id: MoodId;
  label: string;
  emoji: string;
  /** Tailwind background class from design tokens. */
  tint: string;
  mochi: MochiMood;
};

export const MOODS: Record<MoodId, MoodDef> = {
  happy: { id: "happy", label: "Happy", emoji: "😊", tint: "bg-butter", mochi: "happy" },
  calm: { id: "calm", label: "Calm", emoji: "😌", tint: "bg-mint", mochi: "calm" },
  loved: { id: "loved", label: "Loved", emoji: "🥰", tint: "bg-blush", mochi: "love" },
  tired: { id: "tired", label: "Tired", emoji: "😴", tint: "bg-lavender", mochi: "sleepy" },
  sad: { id: "sad", label: "Sad", emoji: "😢", tint: "bg-sky", mochi: "teary" },
  emotional: { id: "emotional", label: "Emotional", emoji: "🥺", tint: "bg-blush", mochi: "teary" },
  anxious: { id: "anxious", label: "Anxious", emoji: "😟", tint: "bg-lavender", mochi: "worried" },
  irritable: { id: "irritable", label: "Irritable", emoji: "😤", tint: "bg-peach", mochi: "grumpy" },
  pain: { id: "pain", label: "In pain", emoji: "🤕", tint: "bg-blush", mochi: "cosy" },
  lonely: { id: "lonely", label: "Lonely", emoji: "🫂", tint: "bg-sky", mochi: "teary" },
};

/** Order used to choose the "primary" mood when several are picked (01-features F6). */
export const MOOD_PRIORITY: MoodId[] = [
  "pain",
  "sad",
  "anxious",
  "lonely",
  "emotional",
  "irritable",
  "tired",
  "happy",
  "loved",
  "calm",
];

export const GOOD_MOODS: MoodId[] = ["happy", "calm", "loved"];

export function primaryMood(moods: readonly MoodId[]): MoodId | null {
  for (const m of MOOD_PRIORITY) if (moods.includes(m)) return m;
  return null;
}

export const SYMPTOM_IDS = [
  "cramps",
  "headache",
  "bloating",
  "backPain",
  "tiredness",
  "acne",
  "cravings",
  "tender",
  "nausea",
  "sleep",
] as const;
export type SymptomId = (typeof SYMPTOM_IDS)[number];

export const SYMPTOMS: Record<SymptomId, { id: SymptomId; label: string; emoji: string }> = {
  cramps: { id: "cramps", label: "Cramps", emoji: "🌀" },
  headache: { id: "headache", label: "Headache", emoji: "🤯" },
  bloating: { id: "bloating", label: "Bloating", emoji: "🎈" },
  backPain: { id: "backPain", label: "Back pain", emoji: "🪵" },
  tiredness: { id: "tiredness", label: "Tiredness", emoji: "🥱" },
  acne: { id: "acne", label: "Acne", emoji: "🔴" },
  cravings: { id: "cravings", label: "Cravings", emoji: "🍫" },
  tender: { id: "tender", label: "Tender breasts", emoji: "💗" },
  nausea: { id: "nausea", label: "Nausea", emoji: "🤢" },
  sleep: { id: "sleep", label: "Poor sleep", emoji: "🌙" },
};

export const FLOWS = ["spotting", "light", "medium", "heavy"] as const;
export type Flow = (typeof FLOWS)[number];
export const FLOW_LABELS: Record<Flow, { label: string; drops: number }> = {
  spotting: { label: "Spotting", drops: 0 },
  light: { label: "Light", drops: 1 },
  medium: { label: "Medium", drops: 2 },
  heavy: { label: "Heavy", drops: 3 },
};

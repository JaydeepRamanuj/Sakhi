import type { Prediction } from "@/lib/cycle/predict";
import { formatRange } from "@/lib/dates";

/** Home prediction copy per status (02-prediction "Copy for each status"). */
export function predictionCopy(p: Prediction): { title: string; body: string; badge?: string } {
  const badge = p.confidence === "early" ? "early guess" : p.confidence === "low" ? "rough guess" : undefined;
  const range = p.rangeStart && p.rangeEnd ? formatRange(p.rangeStart, p.rangeEnd) : "";
  switch (p.status) {
    case "none":
      return {
        title: "Let's get to know your rhythm",
        body: "Tell me when your last period started and I'll start learning your cycle.",
      };
    case "period":
      return {
        title: `Day ${p.periodDay} of your period`,
        body: "Rest is productive too. Warm drinks, cosy clothes, no guilt.",
      };
    case "soon":
      return {
        title: `Your period may arrive soon`,
        body: `Likely around ${range}. Maybe pack a pad and be extra kind to yourself 🌸`,
        badge,
      };
    case "window":
      return {
        title: "Your period may come any day now",
        body: `Expected ${range}. Be extra gentle with yourself.`,
        badge,
      };
    case "late":
      return {
        title: "Running a little late",
        body: "That's really common — stress, sleep and travel can all shift things. I'll keep watching with you.",
      };
    default: {
      const n = p.daysUntil ?? 0;
      return {
        title: `Next period in about ${n} ${n === 1 ? "day" : "days"}`,
        body: range,
        badge,
      };
    }
  }
}

export function greeting(hour: number | null): string {
  if (hour === null) return "Hi love";
  if (hour < 5) return "Still awake, love?";
  if (hour < 12) return "Good morning, love";
  if (hour < 17) return "Good afternoon, love";
  if (hour < 21) return "Good evening, love";
  return "Cosy night, love";
}

"use client";

import { motion } from "motion/react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { MOOD_IDS, MOODS, type MoodId } from "@/content/moods";
import { cn } from "@/lib/utils";

export const MAX_MOODS = 3;

/** Pick 1–3 feelings (01-features F5). */
export function MoodChips({ value, onChange }: { value: MoodId[]; onChange: (v: MoodId[]) => void }) {
  const full = value.length >= MAX_MOODS;
  return (
    <ToggleGroup
      type="multiple"
      variant="chip"
      spacing={3}
      value={value}
      onValueChange={(v) => onChange((v as MoodId[]).slice(0, MAX_MOODS))}
      className="grid w-full grid-cols-2 gap-3"
      aria-label="How are you feeling? Pick up to three"
    >
      {MOOD_IDS.map((id) => {
        const m = MOODS[id];
        const on = value.includes(id);
        return (
          <ToggleGroupItem
            key={id}
            value={id}
            disabled={full && !on}
            className="h-16 justify-start gap-3 px-2 pr-4 text-[15px] disabled:opacity-45"
          >
            <motion.span
              aria-hidden
              animate={on ? { scale: [1, 1.25, 1], rotate: [0, -8, 0] } : { scale: 1 }}
              transition={{ duration: 0.45 }}
              className={cn("flex size-12 items-center justify-center rounded-full text-2xl", m.tint)}
            >
              {m.emoji}
            </motion.span>
            {m.label}
          </ToggleGroupItem>
        );
      })}
    </ToggleGroup>
  );
}

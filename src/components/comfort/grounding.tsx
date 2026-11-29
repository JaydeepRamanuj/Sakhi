"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const STEPS = [
  { n: 5, sense: "things you can see", emoji: "👀" },
  { n: 4, sense: "things you can touch", emoji: "🤲" },
  { n: 3, sense: "things you can hear", emoji: "👂" },
  { n: 2, sense: "things you can smell", emoji: "🌸" },
  { n: 1, sense: "thing you can taste", emoji: "🍵" },
];

/** 5-4-3-2-1 grounding walkthrough. */
export function Grounding() {
  const [i, setI] = useState(0);
  const done = i >= STEPS.length;
  return (
    <div className="flex flex-col items-center gap-4 py-2 text-center">
      <AnimatePresence mode="wait">
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="flex min-h-32 flex-col items-center justify-center gap-2"
        >
          {done ? (
            <>
              <span className="text-5xl" aria-hidden>🌿</span>
              <p className="font-serif text-xl font-semibold text-cocoa">You&apos;re here. You&apos;re safe. Well done.</p>
            </>
          ) : (
            <>
              <span className="text-5xl" aria-hidden>{STEPS[i].emoji}</span>
              <p className="font-serif text-2xl font-semibold text-cocoa">
                Name <span className="text-rose-deep">{STEPS[i].n}</span> {STEPS[i].sense}
              </p>
              <p className="text-sm text-cocoa-soft">Take your time. Say them out loud or in your head.</p>
            </>
          )}
        </motion.div>
      </AnimatePresence>
      <Button variant={done ? "soft" : "default"} onClick={() => setI(done ? 0 : i + 1)}>
        {done ? "Start again" : i === STEPS.length - 1 ? "Finish" : "Next"}
      </Button>
    </div>
  );
}

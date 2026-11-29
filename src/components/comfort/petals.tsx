"use client";

import { motion, useReducedMotion } from "motion/react";
import { useMemo } from "react";
import { seededRandom } from "@/lib/comfort/pick";

const COLORS = ["var(--rose)", "var(--blush)", "var(--lavender)", "var(--butter)", "var(--peach)"];

/** Gentle petal confetti for good moments only. Nothing under reduced motion. */
export function Petals({ burst }: { burst: number }) {
  const reduce = useReducedMotion();
  const petals = useMemo(() => {
    const rnd = seededRandom(`petals${burst}`);
    return Array.from({ length: 22 }, (_, i) => ({
      i,
      x: rnd() * 100,
      drift: (rnd() - 0.5) * 80,
      rotate: rnd() * 360,
      delay: rnd() * 0.3,
      size: 8 + rnd() * 8,
      color: COLORS[Math.floor(rnd() * COLORS.length)],
    }));
  }, [burst]);
  if (reduce || burst === 0) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {petals.map((p) => (
        <motion.span
          key={`${burst}-${p.i}`}
          className="absolute top-0 block rounded-[60%_0]"
          style={{ left: `${p.x}%`, width: p.size, height: p.size, background: p.color }}
          initial={{ y: -20, opacity: 0, rotate: p.rotate }}
          animate={{ y: "70vh", x: p.drift, opacity: [0, 1, 1, 0], rotate: p.rotate + 180 }}
          transition={{ duration: 1.2, delay: p.delay, ease: "easeOut" }}
        />
      ))}
    </div>
  );
}

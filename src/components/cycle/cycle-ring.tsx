"use client";

import { motion, useReducedMotion } from "motion/react";
import type { Prediction } from "@/lib/cycle/predict";
import { addDaysTo, type ISODay } from "@/lib/dates";

const PHASE_LABEL = {
  menstrual: "Period days",
  follicular: "Fresh start",
  ovulatory: "Mid-cycle",
  luteal: "Winding down",
} as const;

type Props = {
  prediction: Prediction;
  /** Logged period days (for colouring the current cycle). */
  periodDays: Set<ISODay>;
  today: ISODay;
};

/** A soft ring of beads, one per cycle day (03-design-system: rose = period, lavender = predicted, peach = today). */
export function CycleRing({ prediction: p, periodDays, today }: Props) {
  const reduce = useReducedMotion();
  const size = 260;
  const c = size / 2;
  const r = 108;

  if (!p.hasData || !p.lastStart || p.cycleDay === null) return null;

  const n = Math.max(p.cycleLength, p.cycleDay);
  const predictedFrom = p.cycleLength + 1 - p.spread; // cycle day where predicted range begins
  const beads = Array.from({ length: n }, (_, i) => {
    const day = i + 1;
    const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
    const x = c + r * Math.cos(angle);
    const y = c + r * Math.sin(angle);
    const date = addDaysTo(p.lastStart!, i);
    const isToday = date === today;
    const isPeriod = periodDays.has(date);
    const isPredicted = !isPeriod && day >= predictedFrom && date > today;
    const isPast = date < today;
    return { day, x, y, isToday, isPeriod, isPredicted, isPast };
  });

  const label =
    p.status === "period"
      ? `Day ${p.periodDay} of your period`
      : p.status === "late"
        ? `Day ${p.cycleDay} of your cycle, running a little late`
        : `Day ${p.cycleDay} of your cycle`;

  return (
    <div className="relative mx-auto" style={{ width: size, height: size }} role="img" aria-label={label}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} className="overflow-visible">
        <circle cx={c} cy={c} r={r} fill="none" className="stroke-blush" strokeWidth="14" opacity="0.55" />
        {beads.map((b, i) => {
          const fill = b.isToday
            ? "var(--peach)"
            : b.isPeriod
              ? "var(--rose)"
              : b.isPredicted
                ? "var(--plum)"
                : b.isPast
                  ? "var(--rose)"
                  : "var(--glass-strong)";
          const opacity = b.isToday || b.isPeriod ? 1 : b.isPredicted ? 0.45 : b.isPast ? 0.28 : 1;
          return (
            <motion.circle
              key={b.day}
              cx={b.x}
              cy={b.y}
              r={b.isToday ? 13 : b.isPeriod ? 6.5 : 5}
              fill={fill}
              opacity={opacity}
              stroke={b.isToday ? "var(--rose-deep)" : "none"}
              strokeWidth={b.isToday ? 3 : 0}
              initial={reduce ? false : { scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity }}
              transition={{ delay: reduce ? 0 : i * 0.012, type: "spring", stiffness: 260, damping: 20 }}
              style={{ transformOrigin: `${b.x}px ${b.y}px` }}
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-[13px] font-bold tracking-wide text-cocoa-soft uppercase">
          {p.status === "period" ? "Period" : "Cycle"}
        </span>
        <span className="font-serif text-6xl leading-none font-semibold text-cocoa">
          {p.status === "period" ? p.periodDay : p.cycleDay}
        </span>
        <span className="mt-1 text-sm font-semibold text-rose-deep">
          {p.status === "period" ? "be gentle today" : p.phase ? PHASE_LABEL[p.phase] : ""}
        </span>
      </div>
    </div>
  );
}

"use client";

import { Pause, Play } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const PHASES = [
  { label: "Breathe in", seconds: 4, scale: 1 },
  { label: "Hold", seconds: 7, scale: 1 },
  { label: "Breathe out", seconds: 8, scale: 0.55 },
] as const;
const ROUNDS = 4;

/** 4-7-8 breathing (01-features F6). Reduced motion: no scaling, text guidance only. */
export function BreathingCircle() {
  const reduce = useReducedMotion();
  const [started, setStarted] = useState(false);
  const [state, setState] = useState({ phase: 0, left: PHASES[0].seconds as number, round: 1, done: false });

  const running = started && !state.done;
  const finished = state.done;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setState((s) => {
        if (s.left > 1) return { ...s, left: s.left - 1 };
        const next = (s.phase + 1) % PHASES.length;
        if (next === 0 && s.round >= ROUNDS) return { ...s, done: true };
        return { phase: next, left: PHASES[next].seconds, round: next === 0 ? s.round + 1 : s.round, done: false };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const { phase, left, round } = state;
  const current = PHASES[phase];
  const start = () => {
    setState({ phase: 0, left: PHASES[0].seconds, round: 1, done: false });
    setStarted(true);
  };

  return (
    <div className="flex flex-col items-center gap-4 py-2">
      <div className="relative flex size-56 items-center justify-center">
        <div className="absolute inset-0 rounded-full bg-lavender/50" />
        <motion.div
          className="absolute inset-4 rounded-full bg-gradient-to-br from-blush to-lavender shadow-lift"
          initial={false}
          animate={{ scale: running && !reduce ? current.scale : 0.7 }}
          transition={{ duration: running ? current.seconds : 0.6, ease: "easeInOut" }}
        />
        <div className="relative text-center" aria-live="polite">
          {running ? (
            <>
              <p className="font-serif text-2xl font-semibold text-cocoa">{current.label}</p>
              <p className="text-4xl font-extrabold text-rose-deep tabular-nums">{left}</p>
            </>
          ) : (
            <p className="max-w-32 font-serif text-xl font-semibold text-cocoa">
              {finished ? "Beautifully done 💗" : "Ready when you are"}
            </p>
          )}
        </div>
      </div>
      {running && <p className="text-sm font-semibold text-cocoa-soft">Round {round} of {ROUNDS}</p>}
      <Button variant={running ? "soft" : "default"} onClick={() => (running ? setStarted(false) : start())}>
        {running ? <Pause /> : <Play fill="currentColor" />}
        {running ? "Pause" : finished ? "Again" : "Start breathing"}
      </Button>
    </div>
  );
}

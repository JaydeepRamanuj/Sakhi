"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import type { MochiMood } from "./types";

/**
 * Mochi the bunny — Sakhi's companion (03-design-system §5).
 * Pure inline SVG so it is tiny, crisp and works offline. Mascot colours are
 * intentionally fixed (a white bunny looks the same in light and dark mode).
 */

const INK = "#6b4f52";
const BODY = "#fffaf7";
const INNER_EAR = "#f6b9c4";
const CHEEK = "#f7a8b8";
const ROSE = "#e58a9b";

type Props = {
  mood?: MochiMood;
  size?: number;
  className?: string;
  /** Gentle idle breathing + blinking. */
  animated?: boolean;
  title?: string;
};

const LABELS: Record<MochiMood, string> = {
  happy: "Mochi the bunny, smiling",
  calm: "Mochi the bunny, peaceful",
  love: "Mochi the bunny, with hearts",
  sleepy: "Mochi the bunny, sleepy",
  teary: "Mochi the bunny, a little teary",
  worried: "Mochi the bunny, a bit worried",
  grumpy: "Mochi the bunny, pouting",
  cosy: "Mochi the bunny, cosy in a blanket with a hot-water bag",
  cheer: "Mochi the bunny, cheering",
  wave: "Mochi the bunny, waving hello",
};

export function Mochi({ mood = "happy", size = 160, className, animated = true, title }: Props) {
  const reduce = useReducedMotion();
  const animate = animated && !reduce;
  const droopy = mood === "sleepy" || mood === "teary" || mood === "cosy";
  const perky = mood === "cheer" || mood === "wave" || mood === "love";

  return (
    <motion.svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      role="img"
      aria-label={title ?? LABELS[mood]}
      className={cn("overflow-visible select-none", className)}
      initial={false}
      animate={animate ? { scale: [1, 1.03, 1] } : undefined}
      transition={animate ? { duration: 4, repeat: Infinity, ease: "easeInOut" } : undefined}
      style={{ transformOrigin: "50% 90%" }}
    >
      {/* soft shadow */}
      <ellipse cx="100" cy="188" rx="52" ry="7" fill={INK} opacity="0.08" />

      {/* ears */}
      <g>
        <motion.g
          initial={false}
          animate={{ rotate: droopy ? -38 : perky ? -6 : -14 }}
          transition={{ type: "spring", stiffness: 120, damping: 14 }}
          style={{ transformOrigin: "80px 80px" }}
        >
          <ellipse cx="76" cy="44" rx="17" ry="42" fill={BODY} stroke={INK} strokeWidth="3.5" />
          <ellipse cx="76" cy="48" rx="8" ry="28" fill={INNER_EAR} />
        </motion.g>
        <motion.g
          initial={false}
          animate={{ rotate: droopy ? 38 : perky ? 6 : 14 }}
          transition={{ type: "spring", stiffness: 120, damping: 14 }}
          style={{ transformOrigin: "120px 80px" }}
        >
          <ellipse cx="124" cy="44" rx="17" ry="42" fill={BODY} stroke={INK} strokeWidth="3.5" />
          <ellipse cx="124" cy="48" rx="8" ry="28" fill={INNER_EAR} />
        </motion.g>
      </g>

      {/* feet */}
      <ellipse cx="78" cy="180" rx="16" ry="9" fill={BODY} stroke={INK} strokeWidth="3.5" />
      <ellipse cx="122" cy="180" rx="16" ry="9" fill={BODY} stroke={INK} strokeWidth="3.5" />

      {/* body */}
      <path
        d="M100 72c40 0 66 28 66 64 0 30-24 46-66 46s-66-16-66-46c0-36 26-64 66-64z"
        fill={BODY}
        stroke={INK}
        strokeWidth="3.5"
      />

      {/* arms / props behind face */}
      {mood === "wave" && <WaveArm animate={animate} />}
      {mood === "cheer" && <CheerArms />}

      {/* cheeks */}
      <ellipse cx="64" cy="140" rx="11" ry="7" fill={CHEEK} opacity={mood === "grumpy" ? 0.9 : 0.6} />
      <ellipse cx="136" cy="140" rx="11" ry="7" fill={CHEEK} opacity={mood === "grumpy" ? 0.9 : 0.6} />

      <Eyes mood={mood} blink={animate} />
      <Brows mood={mood} />
      <Mouth mood={mood} />

      {/* accessories */}
      {mood === "teary" && <Tear animate={animate} />}
      {mood === "sleepy" && <Zzz animate={animate} />}
      {mood === "love" && <Hearts animate={animate} />}
      {mood === "worried" && <SweatDrop />}
      {mood === "grumpy" && <Puff />}
      {mood === "cosy" && <Blanket />}
      {mood === "cheer" && <Sparkles animate={animate} />}
      {mood === "calm" && <Leaf />}
    </motion.svg>
  );
}

function Eyes({ mood, blink }: { mood: MochiMood; blink: boolean }) {
  const closedHappy = mood === "happy" || mood === "cheer" || mood === "calm" || mood === "wave";
  const closedSleepy = mood === "sleepy" || mood === "cosy";
  if (closedHappy) {
    const d = mood === "calm" ? "M70 124q8 6 16 0M114 124q8 6 16 0" : "M70 126q8-10 16 0M114 126q8-10 16 0";
    return <path d={d} fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />;
  }
  if (closedSleepy) {
    return <path d="M70 124q8 7 16 0M114 124q8 7 16 0" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />;
  }
  if (mood === "grumpy") {
    return <path d="M70 126h15M115 126h15" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />;
  }
  if (mood === "love") {
    return (
      <g fill={ROSE}>
        <path d="M78 132l-8-8a5 5 0 017-7l1 1 1-1a5 5 0 017 7z" />
        <path d="M122 132l-8-8a5 5 0 017-7l1 1 1-1a5 5 0 017 7z" />
      </g>
    );
  }
  return (
    <g className={blink ? "mochi-blink" : undefined} style={{ transformOrigin: "100px 124px" }}>
      <circle cx="78" cy="124" r="7" fill={INK} />
      <circle cx="122" cy="124" r="7" fill={INK} />
      <circle cx="80.5" cy="121" r="2.4" fill="#fff" />
      <circle cx="124.5" cy="121" r="2.4" fill="#fff" />
    </g>
  );
}

function Brows({ mood }: { mood: MochiMood }) {
  if (mood === "teary" || mood === "worried")
    return <path d="M68 108l14-5M132 108l-14-5" stroke={INK} strokeWidth="3" strokeLinecap="round" opacity="0.8" />;
  if (mood === "grumpy")
    return <path d="M68 112l16 5M132 112l-16 5" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />;
  return null;
}

function Mouth({ mood }: { mood: MochiMood }) {
  switch (mood) {
    case "cheer":
    case "wave":
      return <path d="M90 140q10 14 20 0z" fill={ROSE} stroke={INK} strokeWidth="3" strokeLinejoin="round" />;
    case "teary":
      return <path d="M92 146q8-7 16 0" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />;
    case "worried":
      return <ellipse cx="100" cy="144" rx="4.5" ry="5.5" fill={INK} />;
    case "grumpy":
      return <path d="M91 145q4.5-4 9 0t9 0" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />;
    case "sleepy":
    case "cosy":
      return <ellipse cx="100" cy="143" rx="4" ry="3" fill={INK} opacity="0.85" />;
    default:
      return <path d="M92 139q4 5 8 0q4 5 8 0" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />;
  }
}

const float = (animate: boolean, delay = 0) =>
  animate
    ? {
        animate: { y: [0, -6, 0], opacity: [0.9, 1, 0.9] },
        transition: { duration: 2.6, repeat: Infinity, ease: "easeInOut" as const, delay },
      }
    : {};

function Tear({ animate }: { animate: boolean }) {
  return (
    <motion.path
      d="M86 132q-4 8 0 11a4 4 0 004-4q0-3-4-7z"
      fill="#9cc3ec"
      {...(animate
        ? { animate: { y: [0, 8, 0], opacity: [1, 0.6, 1] }, transition: { duration: 3, repeat: Infinity, ease: "easeInOut" } }
        : {})}
    />
  );
}

function Zzz({ animate }: { animate: boolean }) {
  return (
    <motion.g {...float(animate)} fill="none" stroke="#9c7bb8" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M150 70h12l-12 13h12" />
      <path d="M168 50h8l-8 9h8" opacity="0.7" />
    </motion.g>
  );
}

function Hearts({ animate }: { animate: boolean }) {
  return (
    <>
      <motion.path {...float(animate)} d="M160 78l-10-10a6 6 0 019-8l1 1 1-1a6 6 0 019 8z" fill={ROSE} />
      <motion.path {...float(animate, 0.8)} d="M42 72l-7-7a4 4 0 016-6l1 1 1-1a4 4 0 016 6z" fill="#f6b9c4" />
    </>
  );
}

function SweatDrop() {
  return <path d="M148 98q-6 10 0 14a5 5 0 006-5q0-4-6-9z" fill="#9cc3ec" />;
}

function Puff() {
  return (
    <g fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" opacity="0.55">
      <path d="M156 92q8-2 10 6" />
      <path d="M160 104q8 0 8 8" />
    </g>
  );
}

function Leaf() {
  return (
    <g>
      <path d="M150 92q16-14 26-4-6 16-26 4z" fill="#bfe3cf" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M152 92q10-3 18-5" stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
  );
}

function Blanket() {
  return (
    <g>
      {/* hot-water bag */}
      <rect x="84" y="150" width="32" height="26" rx="9" fill="#f4a3a8" stroke={INK} strokeWidth="3" />
      <rect x="94" y="144" width="12" height="8" rx="2" fill="#f4a3a8" stroke={INK} strokeWidth="3" />
      <path d="M92 160q8 4 16 0" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.8" />
      {/* blanket */}
      <path
        d="M36 150q6-16 30-12 34 18 68 0 24-4 30 12 4 30-64 32-68-2-64-32z"
        fill="#e6ddf6"
        stroke={INK}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <g fill="#fff" opacity="0.9">
        <circle cx="62" cy="162" r="3" />
        <circle cx="100" cy="172" r="3" />
        <circle cx="138" cy="162" r="3" />
        <circle cx="80" cy="176" r="2.4" />
        <circle cx="120" cy="176" r="2.4" />
      </g>
    </g>
  );
}

function WaveArm({ animate }: { animate: boolean }) {
  return (
    <motion.g
      style={{ transformOrigin: "150px 130px" }}
      {...(animate
        ? { animate: { rotate: [0, -18, 0, -18, 0] }, transition: { duration: 1.6, repeat: Infinity, repeatDelay: 1.4 } }
        : {})}
    >
      <ellipse cx="164" cy="108" rx="11" ry="20" transform="rotate(30 164 108)" fill={BODY} stroke={INK} strokeWidth="3.5" />
    </motion.g>
  );
}

function CheerArms() {
  return (
    <g fill={BODY} stroke={INK} strokeWidth="3.5">
      <ellipse cx="38" cy="104" rx="10" ry="19" transform="rotate(-35 38 104)" />
      <ellipse cx="162" cy="104" rx="10" ry="19" transform="rotate(35 162 104)" />
    </g>
  );
}

function Sparkles({ animate }: { animate: boolean }) {
  const star = "M0-9l2.5 6.5 6.5 2.5-6.5 2.5-2.5 6.5-2.5-6.5-6.5-2.5 6.5-2.5z";
  return (
    <>
      <motion.path {...float(animate)} d={star} transform="translate(26 70)" fill="#ffd77a" />
      <motion.path {...float(animate, 0.6)} d={star} transform="translate(176 66) scale(0.8)" fill="#f6b9c4" />
      <motion.path {...float(animate, 1.2)} d={star} transform="translate(166 30) scale(0.6)" fill="#c9b6ec" />
    </>
  );
}

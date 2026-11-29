"use client";

import { Check, Clock, Flame, MessageCircleHeart, Moon, Wind } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { MoodId } from "@/content/moods";
import { BreathingCircle } from "./breathing-circle";
import { Grounding } from "./grounding";

/** One small, mood-matched action (01-features F6 table). */
export function ActionCard({ mood }: { mood: MoodId }) {
  switch (mood) {
    case "pain":
      return <PainCare />;
    case "sad":
    case "emotional":
      return (
        <Card title="Breathe with me" icon={<Wind />}>
          <BreathingCircle />
        </Card>
      );
    case "anxious":
      return (
        <Card title="Let's ground you" icon={<Wind />}>
          <Grounding />
        </Card>
      );
    case "irritable":
      return <FiveMinutes />;
    case "tired":
      return <OneThing />;
    case "lonely":
      return (
        <Card title="Reach out" icon={<MessageCircleHeart />}>
          <p className="text-[15px] text-cocoa">
            Send a little message to someone you love. Even just a 💗 — they&apos;ll be so happy to hear from you.
          </p>
          <Button asChild variant="soft" className="mt-3 w-full">
            <a href="sms:">Open messages</a>
          </Button>
        </Card>
      );
    default:
      return null;
  }
}

function Card({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="soft-card p-5">
      <h2 className="mb-3 flex items-center gap-2 text-[15px] font-bold text-plum [&_svg]:size-5">
        {icon}
        {title}
      </h2>
      {children}
    </section>
  );
}

const STRETCHES = [
  "Child's pose: knees wide, arms forward, forehead down. Breathe for 5 slow breaths.",
  "Lie on your back, hug your knees to your chest and rock gently side to side.",
  "Cat–cow: on hands and knees, round your back up, then let your belly drop. Slowly, 5 times.",
  "Lie on your back, knees bent, let them fall gently to one side, then the other.",
];

function PainCare() {
  const [done, setDone] = useState<number[]>([]);
  const toggle = (i: number) => setDone((d) => (d.includes(i) ? d.filter((x) => x !== i) : [...d, i]));
  return (
    <Card title="Gentle care for cramps" icon={<Flame />}>
      <ul className="mb-4 flex flex-col gap-2 text-[15px] text-cocoa">
        <li className="flex gap-2">🔥 A hot-water bag on your tummy or lower back</li>
        <li className="flex gap-2">🍵 Sip something warm — ginger or ajwain tea is lovely</li>
        <li className="flex gap-2">🛌 Lie down and let your body be heavy</li>
      </ul>
      <p className="mb-2 text-sm font-bold text-cocoa-soft">A 3-minute gentle stretch</p>
      <ol className="flex flex-col gap-2">
        {STRETCHES.map((s, i) => (
          <li key={i}>
            <button
              onClick={() => toggle(i)}
              aria-pressed={done.includes(i)}
              className="flex w-full items-start gap-3 rounded-2xl bg-glass-strong p-3 text-left text-sm text-cocoa transition-colors aria-pressed:bg-mint"
            >
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-blush text-xs font-extrabold text-rose-deep">
                {done.includes(i) ? <Check className="size-4" /> : i + 1}
              </span>
              {s}
            </button>
          </li>
        ))}
      </ol>
    </Card>
  );
}

function FiveMinutes() {
  const [endAt, setEndAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!endAt) return;
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [endAt]);
  const left = endAt ? Math.max(0, Math.ceil((endAt - now) / 1000)) : 300;
  const mm = Math.floor(left / 60);
  const ss = String(left % 60).padStart(2, "0");
  return (
    <Card title="Five minutes, just for you" icon={<Clock />}>
      <p className="text-[15px] text-cocoa">
        Step away. Put on headphones, drink some cold water, look out of a window. Nobody needs anything from you right now.
      </p>
      <p className="my-4 text-center text-5xl font-extrabold text-rose-deep tabular-nums" aria-live="polite">
        {endAt && left === 0 ? "💗" : `${mm}:${ss}`}
      </p>
      <Button
        className="w-full"
        variant={endAt ? "soft" : "default"}
        onClick={() => {
          const t = Date.now();
          setNow(t);
          setEndAt(endAt ? null : t + 300_000);
        }}
      >
        {endAt ? (left === 0 ? "That was lovely" : "Stop") : "Start my 5 minutes"}
      </Button>
    </Card>
  );
}

function OneThing() {
  const [text, setText] = useState("");
  const [done, setDone] = useState(false);
  return (
    <Card title="Permission to rest" icon={<Moon />}>
      <p className="text-[15px] text-cocoa">
        Today&apos;s to-do list only needs one thing on it. Everything else can wait for a more sparkly day.
      </p>
      <div className="mt-3 flex items-center gap-2">
        <Button
          size="icon"
          variant={done ? "default" : "soft"}
          aria-label={done ? "Not done yet" : "Mark as done"}
          aria-pressed={done}
          onClick={() => setDone(!done)}
        >
          <Check />
        </Button>
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="My one thing today…"
          maxLength={60}
          className={done ? "line-through opacity-60" : undefined}
        />
      </div>
      <p className="mt-3 text-sm text-cocoa-soft">And maybe an early night tonight? 🌙</p>
    </Card>
  );
}

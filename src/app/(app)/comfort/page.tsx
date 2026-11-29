"use client";

import { Heart, House, RefreshCw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { ComfortMessage } from "@/content/messages";
import { toast } from "sonner";
import { ActionCard } from "@/components/comfort/action-card";
import { BreathingCircle } from "@/components/comfort/breathing-circle";
import { Petals } from "@/components/comfort/petals";
import { Mochi } from "@/components/mochi/mochi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GOOD_MOODS, MOODS, primaryMood } from "@/content/moods";
import { useAppData } from "@/hooks/use-app-data";
import { pickMessage } from "@/lib/comfort/pick";
import { addMoment, rememberMessage } from "@/lib/db/repo";

export default function ComfortPage() {
  const { ready, today, todayLog, prediction, settings } = useAppData();
  const [burst, setBurst] = useState(0);
  const [jarText, setJarText] = useState("");
  const [saved, setSaved] = useState(false);

  const moods = useMemo(() => (todayLog?.checkInAt ? todayLog.moods : []), [todayLog]);
  const primary = primaryMood(moods);
  const isGood = !!primary && GOOD_MOODS.includes(primary);

  // The shown message lives in state: re-picked when the context changes or she asks for
  // another, but *not* when remembering it updates settings.recentMessageIds.
  const phase = prediction?.phase ?? null;
  const contextKey = `${today}|${moods.join(",")}|${phase}|${todayLog?.checkInAt ?? 0}`;
  const [shown, setShown] = useState<{ key: string; count: number; message: ComfortMessage } | null>(null);
  const pick = (count: number) =>
    pickMessage({
      moods,
      phase,
      recent: settings?.recentMessageIds ?? [],
      seed: `${contextKey}:${count}`,
    });
  if (ready && today && settings && shown?.key !== contextKey) {
    setShown({ key: contextKey, count: 0, message: pick(0) });
  }
  const message = shown?.message ?? null;
  const another = () => shown && setShown({ ...shown, count: shown.count + 1, message: pick(shown.count + 1) });

  useEffect(() => {
    if (message) rememberMessage(message.id).catch(() => {});
  }, [message]);

  if (!ready || !today || !message) return <div className="min-h-dvh" />;

  async function saveToJar() {
    if (!today) return;
    await addMoment(jarText || message!.text, moods, today);
    setSaved(true);
    setBurst((b) => b + 1);
    toast("Saved to your good-moments jar 🫙");
  }

  return (
    <div className="flex flex-col gap-4 pt-6">
      <Petals burst={isGood ? burst + 1 : 0} />
      <header className="flex flex-col items-center text-center">
        <Mochi mood={primary ? (isGood ? (primary === "loved" ? "love" : "cheer") : MOODS[primary].mochi) : "love"} size={150} />
        {primary ? (
          <p className="mt-1 text-sm font-bold text-cocoa-soft">
            You&apos;re feeling {moods.map((m) => MOODS[m].label.toLowerCase()).join(" & ")} — I&apos;m here.
          </p>
        ) : (
          <p className="mt-1 text-sm font-bold text-cocoa-soft">A little comfort, whenever you need it.</p>
        )}
      </header>

      <section className="soft-card relative overflow-hidden px-6 py-8">
        <AnimatePresence mode="wait">
          <motion.p
            key={message.id}
            initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
            transition={{ duration: 0.5 }}
            className="text-center font-serif text-2xl leading-snug font-medium text-cocoa"
          >
            {message.text}
          </motion.p>
        </AnimatePresence>
        <div className="mt-6 flex justify-center">
          <Button variant="soft" onClick={another}>
            <RefreshCw /> Another message
          </Button>
        </div>
      </section>

      {primary && !isGood && <ActionCard mood={primary} />}

      {isGood && (
        <section className="soft-card flex flex-col gap-3 p-5">
          <h2 className="text-[15px] font-bold text-plum">Save this to your good-moments jar 🫙</h2>
          <p className="text-sm text-cocoa-soft">On a hard day, you can open the jar and remember today.</p>
          {saved ? (
            <p className="font-bold text-rose-deep">Saved, love. 💗</p>
          ) : (
            <>
              <Input value={jarText} onChange={(e) => setJarText(e.target.value)} placeholder="What made today good?" maxLength={200} />
              <Button onClick={saveToJar}>
                <Heart fill="currentColor" /> Save to jar
              </Button>
            </>
          )}
        </section>
      )}

      {!primary && (
        <>
          <section className="soft-card p-5">
            <h2 className="mb-3 text-[15px] font-bold text-plum">Breathe with me</h2>
            <BreathingCircle />
          </section>
          <Button asChild size="lg">
            <Link href="/check-in">Tell me how you feel</Link>
          </Button>
        </>
      )}

      <Button asChild variant="ghost">
        <Link href="/">
          <House /> Back home
        </Link>
      </Button>
    </div>
  );
}

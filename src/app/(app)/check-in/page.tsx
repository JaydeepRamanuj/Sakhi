"use client";

import { Battery, BatteryFull, BatteryLow, BatteryMedium, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Mochi } from "@/components/mochi/mochi";
import { MAX_MOODS, MoodChips } from "@/components/mood/mood-chips";
import { FlowChips, SymptomChips } from "@/components/mood/symptom-chips";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { MOODS, primaryMood, type Flow, type MoodId, type SymptomId } from "@/content/moods";
import { useAppData } from "@/hooks/use-app-data";
import { checkIn, FriendlyError, upsertDayLog } from "@/lib/db/repo";
import type { DayLog } from "@/lib/db/schema";

const ENERGY = [
  { icon: Battery, label: "Running on empty" },
  { icon: BatteryLow, label: "Low" },
  { icon: BatteryMedium, label: "Okay" },
  { icon: BatteryFull, label: "Good" },
  { icon: Zap, label: "Sparkly!" },
];

export default function CheckInPage() {
  const router = useRouter();
  const { ready, today, todayLog, prediction } = useAppData();
  const [moods, setMoods] = useState<MoodId[]>([]);
  const [energy, setEnergy] = useState(3);
  const [note, setNote] = useState("");
  const [symptoms, setSymptoms] = useState<SymptomId[]>([]);
  const [flow, setFlow] = useState<Flow | undefined>();
  const [hydrated, setHydrated] = useState(false);
  const [saving, setSaving] = useState(false);

  // Pre-fill body details from today's log once it loads (adjust state during render).
  if (ready && !hydrated) {
    setHydrated(true);
    if (todayLog) {
      setSymptoms(todayLog.symptoms);
      setFlow(todayLog.flow);
      if (todayLog.energy) setEnergy(todayLog.energy);
    }
  }

  if (!ready || !today) return <div className="min-h-dvh" />;

  const primary = primaryMood(moods);
  const inPeriod = prediction?.status === "period";
  const E = ENERGY[energy - 1];

  async function done() {
    if (!today) return;
    setSaving(true);
    try {
      await upsertDayLog(today, { symptoms, flow: flow ?? null });
      await checkIn(today, { moods, energy: energy as DayLog["energy"], note });
      router.push("/comfort");
    } catch (e) {
      toast(e instanceof FriendlyError ? e.message : "Something went a little wrong. Try again?");
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-5 pt-6">
      <header className="flex flex-col items-center gap-1 text-center">
        <Mochi mood={primary ? MOODS[primary].mochi : "calm"} size={120} />
        <h1 className="font-serif text-3xl font-semibold text-cocoa">How are you feeling?</h1>
        <p className="text-[15px] text-cocoa-soft">
          {moods.length >= MAX_MOODS ? "That's three — perfect." : "Pick up to three. There are no wrong answers."}
        </p>
      </header>

      <MoodChips value={moods} onChange={setMoods} />

      <section className="soft-card flex flex-col gap-4 p-5">
        <div className="flex items-center justify-between">
          <Label className="text-[15px] font-bold text-cocoa">Energy</Label>
          <span className="flex items-center gap-1.5 text-sm font-bold text-rose-deep">
            <E.icon className="size-5" /> {E.label}
          </span>
        </div>
        <Slider
          min={1}
          max={5}
          step={1}
          value={[energy]}
          onValueChange={([v]) => setEnergy(v)}
          aria-label="Energy level"
          className="py-2"
        />
        <div className="flex flex-col gap-2">
          <Label htmlFor="note" className="text-[15px] font-bold text-cocoa">
            Anything on your mind? <span className="font-normal text-cocoa-soft">(optional)</span>
          </Label>
          <Input
            id="note"
            value={note}
            maxLength={140}
            placeholder="One little line…"
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
      </section>

      <section className="soft-card flex flex-col gap-3 p-5">
        <h2 className="text-[15px] font-bold text-cocoa">
          How&apos;s your body? <span className="font-normal text-cocoa-soft">(optional)</span>
        </h2>
        {inPeriod && <FlowChips value={flow} onChange={setFlow} />}
        <SymptomChips value={symptoms} onChange={setSymptoms} />
      </section>

      <div className="sticky bottom-28 z-10">
        <Button size="lg" className="w-full" disabled={moods.length === 0 || saving} onClick={done}>
          {moods.length === 0 ? "Pick a feeling first" : "Done 💗"}
        </Button>
      </div>
    </div>
  );
}

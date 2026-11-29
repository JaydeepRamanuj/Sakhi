"use client";

import { ArrowLeft, ArrowRight, Heart, Lock, ShieldCheck, Smartphone } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Blobs } from "@/components/layout/blobs";
import { Mochi } from "@/components/mochi/mochi";
import type { MochiMood } from "@/components/mochi/types";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToday } from "@/hooks/use-today";
import { addDaysTo, daysBetween, formatLong, parseDay, toDay, type ISODay } from "@/lib/dates";
import { startPeriod, updatePeriod, updateSettings } from "@/lib/db/repo";
import { cn } from "@/lib/utils";

const STEPS = 4;
const CYCLE_OPTIONS = Array.from({ length: 20 }, (_, i) => 21 + i); // 21–40
const PERIOD_OPTIONS = Array.from({ length: 9 }, (_, i) => 2 + i); // 2–10

export default function OnboardingPage() {
  const router = useRouter();
  const today = useToday();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [lastStart, setLastStart] = useState<ISODay | null>(null);
  const [cycle, setCycle] = useState("28");
  const [periodLen, setPeriodLen] = useState("5");
  const [saving, setSaving] = useState(false);

  const go = (n: number) => {
    setDir(n > step ? 1 : -1);
    setStep(n);
  };

  async function finish() {
    if (!today) return;
    setSaving(true);
    try {
      await updateSettings({
        onboarded: true,
        usualCycleLength: Number(cycle),
        usualPeriodLength: Number(periodLen),
      });
      if (lastStart) {
        const p = await startPeriod(lastStart, today);
        // If the period is clearly over, close it with the usual length.
        if (p.id && daysBetween(lastStart, today) >= Number(periodLen)) {
          await updatePeriod(p.id, { endDate: addDaysTo(lastStart, Number(periodLen) - 1) }, today);
        }
      }
      try {
        await navigator.storage?.persist?.();
      } catch {}
      router.replace("/");
    } finally {
      setSaving(false);
    }
  }

  const mochi: MochiMood[] = ["wave", "calm", "happy", "love"];

  return (
    <div className="pt-safe mx-auto flex min-h-dvh w-full max-w-[440px] flex-col px-5 pb-8">
      <Blobs />
      <div className="flex items-center justify-between py-4">
        <Button variant="ghost" size="icon" aria-label="Back" onClick={() => go(step - 1)} className={cn(step === 0 && "invisible")}>
          <ArrowLeft />
        </Button>
        <div className="flex gap-1.5" aria-label={`Step ${step + 1} of ${STEPS}`}>
          {Array.from({ length: STEPS }, (_, i) => (
            <span key={i} className={cn("h-2 rounded-full transition-all duration-500 ease-soft", i === step ? "w-6 bg-rose" : "w-2 bg-blush")} />
          ))}
        </div>
        <Button variant="ghost" size="sm" onClick={finish} className={cn(step === STEPS - 1 && "invisible")} disabled={!today}>
          Skip
        </Button>
      </div>

      <div className="flex justify-center py-2">
        <Mochi mood={mochi[step]} size={130} />
      </div>

      <div className="relative flex flex-1 flex-col justify-center">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={step}
            custom={dir}
            initial={{ opacity: 0, x: dir * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -40 }}
            className="flex flex-col gap-5"
          >
            {step === 0 && (
              <>
                <h1 className="text-center font-serif text-3xl font-semibold text-cocoa">Hi love, I&apos;m Sakhi</h1>
                <p className="text-center text-lg leading-relaxed text-cocoa-soft">
                  I&apos;ll keep track of your cycle, ask how you&apos;re feeling, and keep you company on the hard days.
                  I&apos;m Mochi, by the way. 🐰
                </p>
              </>
            )}

            {step === 1 && (
              <>
                <h1 className="text-center font-serif text-2xl font-semibold text-cocoa">When did your last period start?</h1>
                <div className="soft-card flex flex-col items-center p-3">
                  {today && (
                    <Calendar
                      mode="single"
                      selected={lastStart ? parseDay(lastStart) : undefined}
                      onSelect={(d) => setLastStart(d ? toDay(d) : null)}
                      disabled={{ after: parseDay(today) }}
                      defaultMonth={parseDay(today)}
                      className="bg-transparent [--cell-size:--spacing(10)]"
                    />
                  )}
                </div>
                <p className="text-center text-sm font-semibold text-cocoa-soft">
                  {lastStart ? formatLong(lastStart) : "It's okay if you don't remember — you can add it later."}
                </p>
              </>
            )}

            {step === 2 && (
              <>
                <h1 className="text-center font-serif text-2xl font-semibold text-cocoa">How long is your cycle usually?</h1>
                <p className="text-center text-cocoa-soft">
                  From the first day of one period to the first day of the next. Not sure? 28 is a fine guess — I&apos;ll learn yours.
                </p>
                <div className="soft-card flex flex-col gap-4 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <Label htmlFor="cycle" className="text-[15px] font-bold">Cycle length</Label>
                    <Select value={cycle} onValueChange={setCycle}>
                      <SelectTrigger id="cycle" className="w-36">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CYCLE_OPTIONS.map((n) => (
                          <SelectItem key={n} value={String(n)}>{n} days</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <Label htmlFor="plen" className="text-[15px] font-bold">Period length</Label>
                    <Select value={periodLen} onValueChange={setPeriodLen}>
                      <SelectTrigger id="plen" className="w-36">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PERIOD_OPTIONS.map((n) => (
                          <SelectItem key={n} value={String(n)}>{n} days</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <h1 className="text-center font-serif text-2xl font-semibold text-cocoa">A little promise</h1>
                <ul className="soft-card flex flex-col gap-4 p-5 text-[15px] text-cocoa">
                  <PromiseItem icon={Smartphone}>Everything you tell me stays on this phone. No account, no ads, no tracking.</PromiseItem>
                  <PromiseItem icon={Lock}>You can export or erase it all, any time, in one tap.</PromiseItem>
                  <PromiseItem icon={ShieldCheck}>My predictions are gentle estimates — not for contraception and not medical advice.</PromiseItem>
                  <PromiseItem icon={Heart}>I&apos;ll never nag you. Come whenever you like.</PromiseItem>
                </ul>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="pt-6">
        {step < STEPS - 1 ? (
          <Button size="lg" className="w-full" onClick={() => go(step + 1)}>
            {step === 0 ? "Nice to meet you" : step === 1 && !lastStart ? "I don't remember" : "Next"}
            <ArrowRight />
          </Button>
        ) : (
          <Button size="lg" className="w-full" onClick={finish} disabled={saving || !today}>
            Let&apos;s begin <Heart fill="currentColor" />
          </Button>
        )}
      </div>
    </div>
  );
}

function PromiseItem({ icon: Icon, children }: { icon: typeof Heart; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blush text-rose-deep">
        <Icon className="size-[18px]" />
      </span>
      <span className="pt-1.5 leading-snug">{children}</span>
    </li>
  );
}

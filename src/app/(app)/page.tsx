"use client";

import { ArrowRight, Quote } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { CycleRing } from "@/components/cycle/cycle-ring";
import { PeriodAction } from "@/components/cycle/period-action";
import { Mochi } from "@/components/mochi/mochi";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { greeting, predictionCopy } from "@/content/copy";
import { MOODS, primaryMood } from "@/content/moods";
import { useAppData } from "@/hooks/use-app-data";
import { useHour } from "@/hooks/use-today";
import { messageOfTheDay } from "@/lib/comfort/pick";
import { loggedPeriodDays } from "@/lib/cycle/predict";
import { formatLong } from "@/lib/dates";

export default function HomePage() {
  const { ready, today, prediction, periods, todayLog } = useAppData();
  const hour = useHour();

  const periodDays = useMemo(
    () => (today && prediction ? loggedPeriodDays(periods, today, prediction.periodLength) : new Set<string>()),
    [periods, today, prediction],
  );

  if (!ready || !today || !prediction) return <div className="min-h-dvh" />;

  const copy = predictionCopy(prediction);
  const checkedIn = !!todayLog?.checkInAt && todayLog.moods.length > 0;
  const mood = checkedIn ? primaryMood(todayLog!.moods) : null;
  const motd = messageOfTheDay(today, prediction.phase, todayLog?.moods ?? []);

  return (
    <div className="flex flex-col gap-4 pt-6">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-cocoa-soft">{formatLong(today)}</p>
          <h1 className="font-serif text-3xl font-semibold text-cocoa">{greeting(hour)}</h1>
        </div>
        <Mochi mood={mood ? MOODS[mood].mochi : hour !== null && hour >= 21 ? "sleepy" : "happy"} size={72} />
      </header>

      <section className="soft-card flex flex-col items-center gap-4 px-5 pt-6 pb-5">
        {prediction.hasData ? (
          <CycleRing prediction={prediction} periodDays={periodDays} today={today} />
        ) : (
          <Mochi mood="wave" size={150} />
        )}
        <div className="text-center">
          <div className="flex items-center justify-center gap-2">
            <h2 className="font-serif text-xl font-semibold text-cocoa">{copy.title}</h2>
            {copy.badge && (
              <Badge variant="secondary" className="bg-lavender text-plum">
                {copy.badge}
              </Badge>
            )}
          </div>
          {copy.body && <p className="mt-1 text-[15px] text-cocoa-soft">{copy.body}</p>}
        </div>
        <div className="w-full">
          <PeriodAction prediction={prediction} today={today} />
        </div>
      </section>

      <section className="soft-card flex items-center gap-4 p-5">
        {checkedIn && mood ? (
          <>
            <div className="flex -space-x-2 text-3xl" aria-hidden>
              {todayLog!.moods.map((m) => (
                <span key={m} className={`flex size-12 items-center justify-center rounded-full ${MOODS[m].tint} ring-2 ring-cream`}>
                  {MOODS[m].emoji}
                </span>
              ))}
            </div>
            <div className="flex-1">
              <p className="font-bold text-cocoa">
                Feeling {todayLog!.moods.map((m) => MOODS[m].label.toLowerCase()).join(", ")}
              </p>
              <Link href="/comfort" className="inline-flex items-center gap-1 text-sm font-bold text-rose-deep">
                See your comfort <ArrowRight className="size-4" />
              </Link>
            </div>
          </>
        ) : (
          <>
            <Mochi mood="love" size={64} animated={false} />
            <div className="flex-1">
              <p className="font-serif text-lg font-semibold text-cocoa">How are you feeling today?</p>
              <p className="text-sm text-cocoa-soft">Takes ten seconds. I&apos;m listening.</p>
            </div>
            <Button asChild size="icon-lg" aria-label="Check in">
              <Link href="/check-in">
                <ArrowRight />
              </Link>
            </Button>
          </>
        )}
      </section>

      <section className="soft-card relative overflow-hidden p-6">
        <Quote className="absolute -top-1 right-3 size-16 text-blush" aria-hidden />
        <p className="text-[13px] font-bold tracking-wide text-plum uppercase">A little note for you</p>
        <p className="relative mt-2 font-serif text-xl leading-snug text-cocoa">{motd.text}</p>
      </section>
    </div>
  );
}

"use client";

import { useLiveQuery } from "dexie-react-hooks";
import Link from "next/link";
import { useMemo, useState, type ComponentProps } from "react";
import { toast } from "sonner";
import { FlowChips, SymptomChips } from "@/components/mood/symptom-chips";
import { Button } from "@/components/ui/button";
import { Calendar, CalendarDayButton } from "@/components/ui/calendar";
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { MOODS } from "@/content/moods";
import { useAppData } from "@/hooks/use-app-data";
import { loggedPeriodDays } from "@/lib/cycle/predict";
import { addDaysTo, dayRange, formatLong, parseDay, toDay, type ISODay } from "@/lib/dates";
import { FriendlyError, togglePeriodDay, upsertDayLog } from "@/lib/db/repo";
import { db } from "@/lib/db/schema";
import { cn } from "@/lib/utils";

export default function CalendarPage() {
  const { ready, today, periods, prediction } = useAppData();
  const logs = useLiveQuery(() => db.dayLogs.toArray(), []);
  const [selected, setSelected] = useState<ISODay | null>(null);

  const { periodSet, predictedSet, loggedSet } = useMemo(() => {
    const periodSet = today && prediction ? loggedPeriodDays(periods, today, prediction.periodLength) : new Set<ISODay>();
    const predictedSet = new Set<ISODay>();
    if (prediction?.nextStart) {
      for (let k = 0; k < 3; k++) {
        const start = addDaysTo(prediction.nextStart, k * prediction.cycleLength);
        for (const d of dayRange(start, addDaysTo(start, prediction.periodLength - 1))) {
          if (!periodSet.has(d)) predictedSet.add(d);
        }
      }
    }
    const loggedSet = new Set((logs ?? []).filter((l) => l.moods.length || l.symptoms.length).map((l) => l.date));
    return { periodSet, predictedSet, loggedSet };
  }, [periods, today, prediction, logs]);

  if (!ready || !today || !prediction) return <div className="min-h-dvh" />;

  const toDates = (s: Set<ISODay>) => [...s].map(parseDay);

  return (
    <div className="flex flex-col gap-4 pt-6">
      <header>
        <h1 className="font-serif text-3xl font-semibold text-cocoa">Your calendar</h1>
        <p className="text-[15px] text-cocoa-soft">Tap any day to add or change things.</p>
      </header>

      <section className="soft-card p-3">
        <Calendar
          mode="single"
          selected={selected ? parseDay(selected) : undefined}
          onSelect={(d) => d && setSelected(toDay(d))}
          onDayClick={(d) => setSelected(toDay(d))}
          defaultMonth={parseDay(today)}
          modifiers={{
            period: toDates(periodSet),
            predicted: toDates(predictedSet),
            logged: toDates(loggedSet),
          }}
          components={{ DayButton: SakhiDayButton }}
          className="w-full bg-transparent p-1 [--cell-size:--spacing(11)]"
          classNames={{ root: "w-full", today: "" }}
        />
        <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs font-bold text-cocoa-soft">
          <Legend className="bg-rose">Period</Legend>
          <Legend className="border-2 border-dashed border-plum/50 bg-lavender">Predicted</Legend>
          <Legend className="bg-peach ring-2 ring-rose-deep">Today</Legend>
          <Legend className="size-1.5 bg-plum">Check-in</Legend>
        </ul>
      </section>

      {prediction.hasData && (
        <section className="soft-card grid grid-cols-2 gap-3 p-5 text-center">
          <Stat value={prediction.cycleLength} label="day cycle" />
          <Stat value={prediction.periodLength} label="day period" />
        </section>
      )}

      <DayDrawer
        day={selected}
        today={today}
        isPeriod={selected ? periodSet.has(selected) : false}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}

function SakhiDayButton(props: ComponentProps<typeof CalendarDayButton>) {
  const { modifiers, children, className, ...rest } = props;
  return (
    <CalendarDayButton
      {...rest}
      modifiers={modifiers}
      className={cn(
        className,
        "rounded-full text-[15px] font-semibold data-[selected-single=true]:bg-transparent data-[selected-single=true]:text-inherit",
        modifiers.period && "bg-rose text-white hover:bg-rose/90 dark:text-cream",
        modifiers.predicted && "border-2 border-dashed border-plum/40 bg-lavender",
        modifiers.today && "bg-peach ring-2 ring-rose-deep",
        modifiers.today && modifiers.period && "bg-rose",
        modifiers.outside && "opacity-40",
      )}
    >
      {children}
      {modifiers.logged && <span aria-hidden className="absolute bottom-1 size-1.5 rounded-full bg-plum opacity-100!" />}
    </CalendarDayButton>
  );
}

function Legend({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-1.5">
      <span className={cn("inline-block size-3.5 rounded-full", className)} />
      {children}
    </li>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-2xl bg-blush/50 p-3">
      <p className="font-serif text-3xl font-semibold text-cocoa">{value}</p>
      <p className="text-sm font-bold text-cocoa-soft">{label}</p>
    </div>
  );
}

function DayDrawer({ day, today, isPeriod, onClose }: { day: ISODay | null; today: ISODay; isPeriod: boolean; onClose: () => void }) {
  const log = useLiveQuery(() => (day ? db.dayLogs.get(day) : undefined), [day]);
  const future = !!day && day > today;

  async function run(fn: () => Promise<unknown>) {
    try {
      await fn();
    } catch (e) {
      toast(e instanceof FriendlyError ? e.message : "Something went a little wrong. Try again?");
    }
  }

  return (
    <Drawer open={!!day} onOpenChange={(o) => !o && onClose()}>
      <DrawerContent>
        {day && (
          <div className="mx-auto flex w-full max-w-[440px] flex-col gap-4 overflow-y-auto px-5 pb-8">
            <DrawerHeader className="px-0 text-left">
              <DrawerTitle className="font-serif text-2xl">{formatLong(day)}</DrawerTitle>
              <DrawerDescription>{future ? "This day hasn't happened yet." : "Add or change anything for this day."}</DrawerDescription>
            </DrawerHeader>

            {!future && (
              <>
                <div className="flex items-center justify-between rounded-2xl bg-blush/50 p-4">
                  <Label htmlFor="period-day" className="text-[15px] font-bold">Period day</Label>
                  <Switch id="period-day" checked={isPeriod} onCheckedChange={() => run(() => togglePeriodDay(day, today))} />
                </div>

                {isPeriod && (
                  <div className="flex flex-col gap-2">
                    <p className="text-[15px] font-bold text-cocoa">Flow</p>
                    <FlowChips value={log?.flow} onChange={(f) => run(() => upsertDayLog(day, { flow: f ?? null }))} />
                  </div>
                )}

                <div className="flex flex-col gap-2">
                  <p className="text-[15px] font-bold text-cocoa">Body</p>
                  <SymptomChips value={log?.symptoms ?? []} onChange={(s) => run(() => upsertDayLog(day, { symptoms: s }))} />
                </div>

                <div className="flex flex-col gap-2">
                  <p className="text-[15px] font-bold text-cocoa">Feelings</p>
                  {log?.moods.length ? (
                    <p className="text-[15px] text-cocoa">
                      {log.moods.map((m) => `${MOODS[m].emoji} ${MOODS[m].label}`).join("  ·  ")}
                    </p>
                  ) : (
                    <p className="text-sm text-cocoa-soft">No check-in this day.</p>
                  )}
                  {log?.note && <p className="rounded-2xl bg-lavender/60 p-3 text-sm text-cocoa italic">“{log.note}”</p>}
                  {day === today && (
                    <Button asChild variant="soft">
                      <Link href="/check-in">Check in now</Link>
                    </Button>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </DrawerContent>
    </Drawer>
  );
}

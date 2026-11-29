"use client";

import { CalendarDays, Droplet, Sparkle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import type { Prediction } from "@/lib/cycle/predict";
import { formatLong, parseDay, toDay, type ISODay } from "@/lib/dates";
import { endPeriod, FriendlyError, startPeriod } from "@/lib/db/repo";

type Mode = "start" | "end";

/** The big contextual "My period started / ended" button (01-features F3). */
export function PeriodAction({ prediction, today }: { prediction: Prediction; today: ISODay }) {
  const mode: Mode = prediction.status === "period" && prediction.openPeriod ? "end" : "start";
  const [open, setOpen] = useState(false);
  const [day, setDay] = useState<ISODay>(today);

  async function save(d: ISODay) {
    try {
      if (mode === "start") {
        await startPeriod(d, today);
        toast("Noted, love 🌸", { description: "Be gentle with yourself these next few days." });
      } else {
        await endPeriod(d, today);
        toast("All done 💗", { description: "I've noted that your period ended." });
      }
      setOpen(false);
    } catch (e) {
      toast(e instanceof FriendlyError ? e.message : "Something went a little wrong. Try again?");
    }
  }

  return (
    <>
      <div className="flex gap-2">
        <Button size="lg" className="flex-1" onClick={() => save(today)}>
          {mode === "start" ? <Droplet fill="currentColor" /> : <Sparkle fill="currentColor" />}
          {mode === "start" ? "My period started" : "My period ended"}
        </Button>
        <Button
          size="icon-lg"
          variant="soft"
          aria-label="Pick a different day"
          onClick={() => {
            setDay(today);
            setOpen(true);
          }}
        >
          <CalendarDays />
        </Button>
      </div>

      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent>
          <div className="mx-auto w-full max-w-[440px]">
            <DrawerHeader>
              <DrawerTitle className="font-serif text-2xl">
                {mode === "start" ? "When did it start?" : "When did it end?"}
              </DrawerTitle>
              <DrawerDescription>{formatLong(day)}</DrawerDescription>
            </DrawerHeader>
            <div className="flex justify-center px-4">
              <Calendar
                mode="single"
                selected={parseDay(day)}
                onSelect={(d) => d && setDay(toDay(d))}
                disabled={{ after: parseDay(today) }}
                defaultMonth={parseDay(day)}
                className="rounded-3xl bg-transparent [--cell-size:--spacing(10)]"
              />
            </div>
            <DrawerFooter>
              <Button size="lg" onClick={() => save(day)}>
                Save
              </Button>
              <Button variant="ghost" onClick={() => setOpen(false)}>
                Never mind
              </Button>
            </DrawerFooter>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}

"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useMemo } from "react";
import { predict, type Prediction } from "@/lib/cycle/predict";
import { db } from "@/lib/db/schema";
import { getSettings } from "@/lib/db/repo";
import type { DayLog, Period, Settings } from "@/lib/db/schema";
import { useToday } from "./use-today";

export type AppData = {
  ready: boolean;
  today: string | null;
  settings: Settings | undefined;
  periods: Period[];
  todayLog: DayLog | undefined;
  prediction: Prediction | null;
};

export function useAppData(): AppData {
  const today = useToday();
  const settings = useLiveQuery(() => getSettings(), []);
  const periods = useLiveQuery(() => db.periods.orderBy("startDate").toArray(), []);
  const todayLog = useLiveQuery(() => (today ? db.dayLogs.get(today) : undefined), [today]);

  const prediction = useMemo(() => {
    if (!today || !settings || !periods) return null;
    return predict(periods, today, {
      usualCycleLength: settings.usualCycleLength,
      usualPeriodLength: settings.usualPeriodLength,
      reminderDaysBefore: settings.reminderDaysBefore,
    });
  }, [today, settings, periods]);

  return {
    ready: !!today && !!settings && !!periods,
    today,
    settings,
    periods: periods ?? [],
    todayLog,
    prediction,
  };
}

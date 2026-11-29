"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { MotionConfig } from "motion/react";
import { ThemeProvider, useTheme } from "next-themes";
import { useEffect, type ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { useAppData } from "@/hooks/use-app-data";
import { addDaysTo } from "@/lib/dates";
import { db } from "@/lib/db/schema";
import { buildPlan, writePlan } from "@/lib/notifications/plan";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <MotionConfig reducedMotion="user" transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
        {children}
        <ThemeSync />
        <PlanSync />
        <ServiceWorker />
        <Toaster position="top-center" />
      </MotionConfig>
    </ThemeProvider>
  );
}

/** Keeps next-themes in sync with the theme stored in Dexie. */
function ThemeSync() {
  const theme = useLiveQuery(async () => (await db.settings.get("app"))?.theme, []);
  const { setTheme } = useTheme();
  useEffect(() => {
    if (theme) setTheme(theme);
  }, [theme, setTheme]);
  return null;
}

/** Rewrites the local notification plan whenever cycle data changes. */
function PlanSync() {
  const { ready, today, prediction, settings } = useAppData();
  const recentLogs = useLiveQuery(
    () => (today ? db.dayLogs.where("date").between(addDaysTo(today, -2), today, true, true).toArray() : []),
    [today],
  );
  useEffect(() => {
    if (!ready || !today || !settings || !recentLogs) return;
    const plan = buildPlan({
      prediction,
      today,
      reminderDaysBefore: settings.reminderDaysBefore,
      checkedInDays: recentLogs.filter((l) => l.checkInAt).map((l) => l.date),
      periodSoon: settings.notifications.periodSoon,
      detailed: settings.notifications.detailed,
    });
    writePlan(plan).catch(() => {});
  }, [ready, today, prediction, settings, recentLogs]);
  return null;
}

function ServiceWorker() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const enabled = process.env.NODE_ENV === "production" || process.env.NEXT_PUBLIC_ENABLE_SW === "1";
    if (!enabled) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
  }, []);
  return null;
}

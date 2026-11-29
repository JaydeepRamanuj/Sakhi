"use client";

import { useSyncExternalStore } from "react";
import { today as todayOf, type ISODay } from "@/lib/dates";

/** Local "today", re-evaluated every minute and when the app becomes visible. `null` during SSR. */
function subscribe(cb: () => void) {
  const id = window.setInterval(cb, 60_000);
  document.addEventListener("visibilitychange", cb);
  window.addEventListener("focus", cb);
  return () => {
    window.clearInterval(id);
    document.removeEventListener("visibilitychange", cb);
    window.removeEventListener("focus", cb);
  };
}

export function useToday(): ISODay | null {
  return useSyncExternalStore(subscribe, () => todayOf(), () => null);
}

/** Hour of day (0–23) for greetings; `null` during SSR. */
export function useHour(): number | null {
  return useSyncExternalStore(subscribe, () => new Date().getHours(), () => null);
}

"use client";

import { BellRing } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { updateSettings } from "@/lib/db/repo";
import type { Settings } from "@/lib/db/schema";
import {
  disablePush,
  enablePush,
  pushAvailability,
  sendTestPush,
  updatePushTime,
  type PushAvailability,
} from "@/lib/notifications/push-client";

const TIMES = Array.from({ length: 48 }, (_, i) => {
  const h = Math.floor(i / 2);
  const m = i % 2 ? "30" : "00";
  const value = `${String(h).padStart(2, "0")}:${m}`;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return { value, label: `${h12}:${m} ${h < 12 ? "am" : "pm"}` };
});

export function NotificationSettings({ settings }: { settings: Settings }) {
  const [availability, setAvailability] = useState<PushAvailability | null>(null);
  const [busy, setBusy] = useState(false);
  const n = settings.notifications;

  useEffect(() => {
    let alive = true;
    pushAvailability().then((a) => alive && setAvailability(a));
    return () => {
      alive = false;
    };
  }, []);

  async function toggle(on: boolean) {
    setBusy(true);
    try {
      if (on) {
        const r = await enablePush(n.time);
        if (r === "ok") {
          await updateSettings({ notifications: { ...n, enabled: true } });
          toast("Little notes are on 🔔", { description: "I'll check in gently, once a day." });
        } else if (r === "denied") {
          setAvailability("denied");
          toast("Notifications are blocked", { description: "You can allow them in your phone's settings for Sakhi." });
        } else {
          toast("Notifications aren't available right now.");
        }
      } else {
        await disablePush();
        await updateSettings({ notifications: { ...n, enabled: false } });
      }
    } finally {
      setBusy(false);
    }
  }

  async function setTime(time: string) {
    await updateSettings({ notifications: { ...n, time } });
    if (n.enabled) await updatePushTime(time);
  }

  if (availability === null) return null;

  if (availability === "unsupported" || availability === "unconfigured") {
    return (
      <p className="text-sm text-cocoa-soft">
        {availability === "unsupported"
          ? "To get little reminders, open Sakhi in Chrome and add it to your home screen."
          : "Reminders aren't set up on this version of Sakhi yet. They're coming soon 🌸"}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <Row label="Daily check-in reminder" htmlFor="notif">
        <Switch id="notif" checked={n.enabled} disabled={busy || availability === "denied"} onCheckedChange={toggle} />
      </Row>
      {availability === "denied" && (
        <p className="text-sm text-cocoa-soft">Notifications are blocked for Sakhi in your phone&apos;s settings.</p>
      )}
      {n.enabled && (
        <>
          <Row label="Remind me at" htmlFor="notif-time">
            <Select value={n.time} onValueChange={setTime}>
              <SelectTrigger id="notif-time" className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                {TIMES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Row>
          <Row label="Tell me when my period may be coming" htmlFor="notif-soon">
            <Switch
              id="notif-soon"
              checked={n.periodSoon}
              onCheckedChange={(v) => updateSettings({ notifications: { ...n, periodSoon: v } })}
            />
          </Row>
          <Row label="Show details on the lock screen" hint="Off keeps notifications discreet" htmlFor="notif-detail">
            <Switch
              id="notif-detail"
              checked={n.detailed}
              onCheckedChange={(v) => updateSettings({ notifications: { ...n, detailed: v } })}
            />
          </Row>
          <Button
            variant="soft"
            onClick={async () => {
              const ok = await sendTestPush(n.time);
              toast(ok ? "Sent! It should pop up in a moment 💌" : "Couldn't send a test right now.");
            }}
          >
            <BellRing /> Send me a test
          </Button>
        </>
      )}
    </div>
  );
}

export function Row({ label, hint, htmlFor, children }: { label: string; hint?: string; htmlFor?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <Label htmlFor={htmlFor} className="flex flex-col items-start gap-0.5 text-[15px] font-bold text-cocoa">
        {label}
        {hint && <span className="text-xs font-semibold text-cocoa-soft">{hint}</span>}
      </Label>
      {children}
    </div>
  );
}

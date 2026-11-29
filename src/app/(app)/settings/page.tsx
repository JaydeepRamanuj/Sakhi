"use client";

import { Download, HardDrive, HeartHandshake, Moon, Sun, SunMoon, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { NotificationSettings, Row } from "@/components/settings/notification-settings";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useAppData } from "@/hooks/use-app-data";
import { deleteEverything, exportAll, updateSettings } from "@/lib/db/repo";
import type { ThemePref } from "@/lib/db/schema";
import { clearPlan } from "@/lib/notifications/plan";
import { disablePush } from "@/lib/notifications/push-client";

const CYCLE_OPTIONS = Array.from({ length: 20 }, (_, i) => 21 + i);
const PERIOD_OPTIONS = Array.from({ length: 9 }, (_, i) => 2 + i);

export default function SettingsPage() {
  const router = useRouter();
  const { ready, settings, today } = useAppData();
  const [persisted, setPersisted] = useState<boolean | null>(null);

  useEffect(() => {
    navigator.storage?.persisted?.().then(setPersisted).catch(() => setPersisted(null));
  }, []);

  if (!ready || !settings) return <div className="min-h-dvh" />;

  async function doExport() {
    const data = await exportAll();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sakhi-backup-${today}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast("Backup saved 💾", { description: "Keep it somewhere safe, like your Google Drive." });
  }

  async function startFresh() {
    await disablePush().catch(() => {});
    await deleteEverything();
    await clearPlan().catch(() => {});
    toast("Everything's cleared. A fresh start 🌱");
    router.replace("/onboarding");
  }

  return (
    <div className="flex flex-col gap-4 pt-6">
      <header>
        <h1 className="font-serif text-3xl font-semibold text-cocoa">Settings</h1>
        <p className="text-[15px] text-cocoa-soft">Make Sakhi feel like yours.</p>
      </header>

      <Section title="Your cycle">
        <Row label="Usual cycle length" htmlFor="s-cycle">
          <Select
            value={String(settings.usualCycleLength)}
            onValueChange={(v) => updateSettings({ usualCycleLength: Number(v) })}
          >
            <SelectTrigger id="s-cycle" className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CYCLE_OPTIONS.map((n) => (
                <SelectItem key={n} value={String(n)}>{n} days</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Row>
        <Row label="Usual period length" htmlFor="s-period">
          <Select
            value={String(settings.usualPeriodLength)}
            onValueChange={(v) => updateSettings({ usualPeriodLength: Number(v) })}
          >
            <SelectTrigger id="s-period" className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PERIOD_OPTIONS.map((n) => (
                <SelectItem key={n} value={String(n)}>{n} days</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Row>
        <Row label="Heads-up before my period" htmlFor="s-before">
          <Select
            value={String(settings.reminderDaysBefore)}
            onValueChange={(v) => updateSettings({ reminderDaysBefore: Number(v) })}
          >
            <SelectTrigger id="s-before" className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[1, 2, 3].map((n) => (
                <SelectItem key={n} value={String(n)}>{n} {n === 1 ? "day" : "days"}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Row>
        <p className="text-xs text-cocoa-soft">Once you&apos;ve logged a couple of periods, I use your real rhythm instead.</p>
      </Section>

      <Section title="Reminders">
        <NotificationSettings settings={settings} />
      </Section>

      <Section title="Look & feel">
        <ToggleGroup
          type="single"
          variant="chip"
          value={settings.theme}
          onValueChange={(v) => v && updateSettings({ theme: v as ThemePref })}
          className="grid w-full grid-cols-3 gap-2"
          aria-label="Theme"
        >
          <ToggleGroupItem value="light" className="h-12 gap-1.5">
            <Sun /> Day
          </ToggleGroupItem>
          <ToggleGroupItem value="dark" className="h-12 gap-1.5">
            <Moon /> Night
          </ToggleGroupItem>
          <ToggleGroupItem value="system" className="h-12 gap-1.5">
            <SunMoon /> Auto
          </ToggleGroupItem>
        </ToggleGroup>
      </Section>

      <Section title="Your data">
        <p className="flex items-start gap-2 text-sm text-cocoa">
          <HardDrive className="mt-0.5 size-4 shrink-0 text-plum" />
          Everything lives only on this phone.{" "}
          {persisted === true ? "It's protected from automatic clean-up." : "Saving a backup now and then keeps it extra safe."}
        </p>
        <Button variant="soft" onClick={doExport}>
          <Download /> Save a backup
        </Button>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="ghost" className="text-rose-deep">
              <Trash2 /> Start fresh
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-serif text-2xl">Start fresh?</DialogTitle>
              <DialogDescription className="text-[15px]">
                This removes everything Sakhi knows from this phone — periods, check-ins and notes. It can&apos;t be undone.
                Maybe save a backup first?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="gap-2">
              <DialogClose asChild>
                <Button variant="soft">Keep everything</Button>
              </DialogClose>
              <Button onClick={startFresh}>Yes, start fresh</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Section>

      <Section title="About Sakhi">
        <p className="flex items-start gap-2 text-sm text-cocoa">
          <HeartHandshake className="mt-0.5 size-4 shrink-0 text-plum" />
          Sakhi gives gentle estimates, not medical advice, and is not for contraception. If something feels off with your
          body, a doctor is always a good friend to ask.
        </p>
        <p className="text-xs text-cocoa-soft">No ads, no tracking, no account. Made with love. 🌸</p>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="soft-card flex flex-col gap-4 p-5">
      <h2 className="text-[13px] font-extrabold tracking-wide text-plum uppercase">{title}</h2>
      {children}
    </section>
  );
}

import type { Flow, MoodId, SymptomId } from "@/content/moods";
import { addDaysTo, daysBetween, isISODay, type ISODay } from "@/lib/dates";
import { db as defaultDb, DEFAULT_APP_SETTINGS, type DayLog, type Period, type SakhiDB, type Settings } from "./schema";

/**
 * The only place that writes to IndexedDB. Components read with useLiveQuery
 * and call these functions to write. Every write stamps `updatedAt`.
 */

export class FriendlyError extends Error {}

const now = () => Date.now();

// ——— settings ———

export async function getSettings(db: SakhiDB = defaultDb): Promise<Settings> {
  const s = await db.settings.get("app");
  return s ? { ...DEFAULT_APP_SETTINGS, ...s, notifications: { ...DEFAULT_APP_SETTINGS.notifications, ...s.notifications } } : DEFAULT_APP_SETTINGS;
}

export async function updateSettings(patch: Partial<Omit<Settings, "key">>, db: SakhiDB = defaultDb): Promise<Settings> {
  return db.transaction("rw", db.settings, async () => {
    const current = await getSettings(db);
    const next: Settings = {
      ...current,
      ...patch,
      notifications: { ...current.notifications, ...(patch.notifications ?? {}) },
      key: "app",
      updatedAt: now(),
    };
    await db.settings.put(next);
    return next;
  });
}

// ——— periods ———

function overlaps(a: { startDate: ISODay; endDate?: ISODay }, b: { startDate: ISODay; endDate?: ISODay }) {
  const aEnd = a.endDate ?? addDaysTo(a.startDate, 9);
  const bEnd = b.endDate ?? addDaysTo(b.startDate, 9);
  return a.startDate <= bEnd && b.startDate <= aEnd;
}

export async function listPeriods(db: SakhiDB = defaultDb): Promise<Period[]> {
  return db.periods.orderBy("startDate").toArray();
}

/** Starts a period on `day`. If one is already open within 10 days it is returned instead. */
export async function startPeriod(day: ISODay, today: ISODay, db: SakhiDB = defaultDb): Promise<Period> {
  if (!isISODay(day)) throw new FriendlyError("Hmm, that date doesn't look right.");
  if (day > today) throw new FriendlyError("That date is in the future — pick another?");
  return db.transaction("rw", db.periods, async () => {
    const all = await listPeriods(db);
    const same = all.find((p) => p.startDate === day);
    if (same) return same;
    // A period that already contains this day → nothing to do.
    const containing = all.find((p) => p.startDate <= day && (p.endDate ? day <= p.endDate : daysBetween(p.startDate, day) < 10));
    if (containing) return containing;
    const t = now();
    const next = all.find((p) => p.startDate > day);
    // If the next logged period starts within a few days, move its start earlier instead.
    if (next && daysBetween(day, next.startDate) <= 3) {
      await db.periods.update(next.id!, { startDate: day, updatedAt: t });
      return { ...next, startDate: day, updatedAt: t };
    }
    const period: Period = { startDate: day, createdAt: t, updatedAt: t };
    const endBefore = next ? addDaysTo(next.startDate, -1) : undefined;
    if (endBefore && endBefore < day) throw new FriendlyError("That overlaps another period.");
    const id = await db.periods.add(period);
    return { ...period, id };
  });
}

/** Ends the most recent open period on `day`. */
export async function endPeriod(day: ISODay, today: ISODay, db: SakhiDB = defaultDb): Promise<Period | null> {
  if (day > today) throw new FriendlyError("That date is in the future — pick another?");
  return db.transaction("rw", db.periods, async () => {
    const all = await listPeriods(db);
    const open = [...all].reverse().find((p) => !p.endDate && p.startDate <= day);
    if (!open) return null;
    if (day < open.startDate) throw new FriendlyError("The end can't be before the start, love.");
    const t = now();
    await db.periods.update(open.id!, { endDate: day, updatedAt: t });
    return { ...open, endDate: day, updatedAt: t };
  });
}

export async function updatePeriod(
  id: number,
  patch: { startDate?: ISODay; endDate?: ISODay | null },
  today: ISODay,
  db: SakhiDB = defaultDb,
): Promise<void> {
  await db.transaction("rw", db.periods, async () => {
    const p = await db.periods.get(id);
    if (!p) return;
    const next: Period = {
      ...p,
      startDate: patch.startDate ?? p.startDate,
      endDate: patch.endDate === null ? undefined : (patch.endDate ?? p.endDate),
      updatedAt: now(),
    };
    if (next.startDate > today) throw new FriendlyError("That date is in the future — pick another?");
    if (next.endDate && next.endDate < next.startDate) throw new FriendlyError("The end can't be before the start, love.");
    const others = (await listPeriods(db)).filter((o) => o.id !== id);
    if (others.some((o) => overlaps(o, next))) throw new FriendlyError("That would overlap another period.");
    await db.periods.put(next);
  });
}

export async function deletePeriod(id: number, db: SakhiDB = defaultDb): Promise<void> {
  await db.periods.delete(id);
}

/** Toggle a single calendar day as a period day, extending/splitting as needed. */
export async function togglePeriodDay(day: ISODay, today: ISODay, db: SakhiDB = defaultDb): Promise<void> {
  if (day > today) throw new FriendlyError("That day hasn't happened yet.");
  await db.transaction("rw", db.periods, async () => {
    const all = await listPeriods(db);
    const t = now();
    const effEnd = (p: Period) => {
      if (p.endDate) return p.endDate;
      const auto = addDaysTo(p.startDate, 9);
      return today < auto ? today : auto;
    };
    const containing = all.find((p) => p.startDate <= day && day <= effEnd(p));
    if (containing) {
      const end = effEnd(containing);
      if (containing.startDate === day && end === day) {
        await db.periods.delete(containing.id!);
      } else if (containing.startDate === day) {
        await db.periods.update(containing.id!, { startDate: addDaysTo(day, 1), updatedAt: t });
      } else if (end === day) {
        await db.periods.update(containing.id!, { endDate: addDaysTo(day, -1), updatedAt: t });
      } else {
        // Split around the removed day.
        await db.periods.update(containing.id!, { endDate: addDaysTo(day, -1), updatedAt: t });
        await db.periods.add({ startDate: addDaysTo(day, 1), endDate: containing.endDate, createdAt: t, updatedAt: t });
      }
      return;
    }
    // Adjacent to an existing period → extend it.
    const before = all.find((p) => addDaysTo(effEnd(p), 1) === day);
    const after = all.find((p) => addDaysTo(day, 1) === p.startDate);
    if (before && after) {
      await db.periods.update(before.id!, { endDate: after.endDate, updatedAt: t });
      await db.periods.delete(after.id!);
    } else if (before) {
      await db.periods.update(before.id!, { endDate: day, updatedAt: t });
    } else if (after) {
      await db.periods.update(after.id!, { startDate: day, updatedAt: t });
    } else {
      await db.periods.add({ startDate: day, endDate: day, createdAt: t, updatedAt: t });
    }
  });
}

// ——— day logs ———

export async function getDayLog(date: ISODay, db: SakhiDB = defaultDb): Promise<DayLog | undefined> {
  return db.dayLogs.get(date);
}

type DayLogPatch = Partial<{
  moods: MoodId[];
  energy: DayLog["energy"] | null;
  symptoms: SymptomId[];
  flow: Flow | null;
  note: string | null;
}>;

export async function upsertDayLog(date: ISODay, patch: DayLogPatch, db: SakhiDB = defaultDb): Promise<DayLog> {
  return db.transaction("rw", db.dayLogs, async () => {
    const current: DayLog = (await db.dayLogs.get(date)) ?? { date, moods: [], symptoms: [], updatedAt: 0 };
    const next: DayLog = { ...current, updatedAt: now() };
    if (patch.moods) next.moods = patch.moods.slice(0, 3);
    if (patch.symptoms) next.symptoms = patch.symptoms;
    if (patch.energy !== undefined) next.energy = patch.energy ?? undefined;
    if (patch.flow !== undefined) next.flow = patch.flow ?? undefined;
    if (patch.note !== undefined) next.note = patch.note?.slice(0, 280) || undefined;
    await db.dayLogs.put(next);
    return next;
  });
}

/** Daily check-in: latest moods win, notes append (01-features F5). */
export async function checkIn(
  date: ISODay,
  input: { moods: MoodId[]; energy?: DayLog["energy"]; note?: string },
  db: SakhiDB = defaultDb,
): Promise<DayLog> {
  if (input.moods.length === 0) throw new FriendlyError("Pick at least one feeling, love.");
  return db.transaction("rw", db.dayLogs, async () => {
    const current = await db.dayLogs.get(date);
    const note = [current?.note, input.note?.trim()].filter(Boolean).join(" · ").slice(0, 280) || undefined;
    const next: DayLog = {
      date,
      symptoms: current?.symptoms ?? [],
      flow: current?.flow,
      moods: input.moods.slice(0, 3),
      energy: input.energy ?? current?.energy,
      note,
      checkInAt: now(),
      updatedAt: now(),
    };
    await db.dayLogs.put(next);
    return next;
  });
}

// ——— comfort history ———

export async function rememberMessage(id: string, db: SakhiDB = defaultDb): Promise<void> {
  const s = await getSettings(db);
  const recent = [id, ...s.recentMessageIds.filter((x) => x !== id)].slice(0, 30);
  await updateSettings({ recentMessageIds: recent }, db);
}

// ——— moments (good-moments jar) ———

export async function addMoment(text: string, moods: MoodId[], date: ISODay, db: SakhiDB = defaultDb) {
  const t = now();
  return db.moments.add({ text: text.trim().slice(0, 200), moods, date, createdAt: t, updatedAt: t });
}

// ——— export / delete ———

export type ExportFile = {
  app: "sakhi";
  version: 1;
  exportedAt: string;
  periods: Period[];
  dayLogs: DayLog[];
  letters: unknown[];
  moments: unknown[];
  settings: Omit<Settings, "pinHash" | "pinSalt">;
};

export async function exportAll(db: SakhiDB = defaultDb): Promise<ExportFile> {
  const settings = await getSettings(db);
  const { pinHash: _h, pinSalt: _s, ...safeSettings } = settings;
  void _h;
  void _s;
  return {
    app: "sakhi",
    version: 1,
    exportedAt: new Date().toISOString(),
    periods: await db.periods.toArray(),
    dayLogs: await db.dayLogs.toArray(),
    letters: await db.letters.toArray(),
    moments: await db.moments.toArray(),
    settings: safeSettings,
  };
}

export async function deleteEverything(db: SakhiDB = defaultDb): Promise<void> {
  await db.transaction("rw", [db.periods, db.dayLogs, db.letters, db.moments, db.settings], async () => {
    await Promise.all([db.periods.clear(), db.dayLogs.clear(), db.letters.clear(), db.moments.clear(), db.settings.clear()]);
  });
}

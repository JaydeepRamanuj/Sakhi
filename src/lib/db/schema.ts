import Dexie, { type EntityTable } from "dexie";
import type { Flow, MoodId, SymptomId } from "@/content/moods";
import type { ISODay } from "@/lib/dates";

/** Data model — docs/specs/04-architecture.md §3. */

export type Period = {
  id?: number;
  startDate: ISODay;
  endDate?: ISODay;
  createdAt: number;
  updatedAt: number;
};

export type DayLog = {
  date: ISODay;
  moods: MoodId[];
  energy?: 1 | 2 | 3 | 4 | 5;
  symptoms: SymptomId[];
  flow?: Flow;
  note?: string;
  checkInAt?: number;
  updatedAt: number;
};

export type LetterTrigger = "sad" | "pain" | "lonely" | "anxious" | "home" | "happy" | "any";

export type Letter = {
  id?: number;
  openWhen: LetterTrigger;
  title: string;
  body: string;
  from: string;
  createdAt: number;
  readAt?: number;
  updatedAt: number;
};

export type Moment = {
  id?: number;
  text: string;
  moods: MoodId[];
  date: ISODay;
  createdAt: number;
  updatedAt: number;
};

export type ThemePref = "light" | "dark" | "system";

export type Settings = {
  key: "app";
  onboarded: boolean;
  usualCycleLength: number;
  usualPeriodLength: number;
  reminderDaysBefore: number;
  theme: ThemePref;
  notifications: {
    enabled: boolean;
    time: string; // HH:mm
    periodSoon: boolean;
    detailed: boolean;
  };
  pinHash?: string;
  pinSalt?: string;
  recentMessageIds: string[];
  schemaVersion: 1;
  updatedAt: number;
};

export const DEFAULT_APP_SETTINGS: Settings = {
  key: "app",
  onboarded: false,
  usualCycleLength: 28,
  usualPeriodLength: 5,
  reminderDaysBefore: 2,
  theme: "system",
  notifications: { enabled: false, time: "20:30", periodSoon: true, detailed: false },
  recentMessageIds: [],
  schemaVersion: 1,
  updatedAt: 0,
};

export class SakhiDB extends Dexie {
  periods!: EntityTable<Period, "id">;
  dayLogs!: EntityTable<DayLog, "date">;
  letters!: EntityTable<Letter, "id">;
  moments!: EntityTable<Moment, "id">;
  settings!: EntityTable<Settings, "key">;

  constructor(name = "sakhi") {
    super(name);
    this.version(1).stores({
      periods: "++id, startDate, endDate",
      dayLogs: "&date",
      letters: "++id, openWhen, readAt",
      moments: "++id, createdAt",
      settings: "&key",
    });
  }
}

export const db = new SakhiDB();

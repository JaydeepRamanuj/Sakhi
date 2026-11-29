// Captures app screens at Android phone size in light + dark mode into .screenshots/.
// Usage: node scripts/screenshots.mjs [baseUrl] [scenario]
//   scenario: "mid" (default, mid-cycle, sad+tired) | "period" (day 2, in pain) | "happy"
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";

const require = createRequire(import.meta.url);
let chromium, devices;
try {
  ({ chromium, devices } = require("playwright"));
} catch {
  ({ chromium, devices } = await import("playwright"));
}

const base = process.argv[2] ?? "http://localhost:3100";
const scenario = process.argv[3] ?? "mid";
const out = ".screenshots";
mkdirSync(out, { recursive: true });

const pad = (n) => String(n).padStart(2, "0");
const day = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

function seedData() {
  const lastStartOffset = scenario === "period" ? -1 : -12;
  const lengths = [29, 27, 28, 30];
  const starts = [lastStartOffset];
  for (const l of lengths) starts.unshift(starts[0] - l);
  const periods = starts.map((s, i) => ({
    startDate: day(s),
    ...(i === starts.length - 1 && scenario === "period" ? {} : { endDate: day(s + 4) }),
    createdAt: 1,
    updatedAt: 1,
  }));
  const moods = scenario === "period" ? ["pain", "tired"] : scenario === "happy" ? ["happy", "loved"] : ["sad", "tired"];
  const dayLogs = [
    { date: day(0), moods, symptoms: ["cramps"], energy: 2, checkInAt: Date.now(), updatedAt: 1 },
    { date: day(-3), moods: ["calm"], symptoms: [], checkInAt: 1, updatedAt: 1 },
  ];
  const settings = {
    key: "app",
    onboarded: true,
    usualCycleLength: 28,
    usualPeriodLength: 5,
    reminderDaysBefore: 2,
    theme: "system",
    notifications: { enabled: false, time: "20:30", periodSoon: true, detailed: false },
    recentMessageIds: [],
    schemaVersion: 1,
    updatedAt: 1,
  };
  return { periods, dayLogs, settings };
}

async function seed(page) {
  await page.goto(`${base}/settings`);
  await page.waitForTimeout(800);
  await page.evaluate(async (data) => {
    const db = await new Promise((res, rej) => {
      const r = indexedDB.open("sakhi");
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    const tx = db.transaction(["periods", "dayLogs", "settings"], "readwrite");
    tx.objectStore("periods").clear();
    tx.objectStore("dayLogs").clear();
    for (const p of data.periods) tx.objectStore("periods").add(p);
    for (const l of data.dayLogs) tx.objectStore("dayLogs").put(l);
    tx.objectStore("settings").put(data.settings);
    await new Promise((res) => (tx.oncomplete = res));
    db.close();
  }, seedData());
}

const routes = process.argv[4] ? process.argv[4].split(",") : ["/", "/check-in", "/comfort", "/calendar", "/settings"];
const browser = await chromium.launch();
for (const scheme of ["light", "dark"]) {
  // Fresh context: onboarding
  const fresh = await browser.newContext({ ...devices["Pixel 7"], colorScheme: scheme });
  const fp = await fresh.newPage();
  await fp.goto(`${base}/onboarding`);
  await fp.waitForTimeout(1200);
  await fp.screenshot({ path: `${out}/${scheme}-onboarding.png` });
  await fresh.close();

  const ctx = await browser.newContext({ ...devices["Pixel 7"], colorScheme: scheme });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.error(`[pageerror] ${e.message}`));
  await seed(page);
  for (const r of routes) {
    await page.goto(`${base}${r}`);
    await page.waitForTimeout(1600);
    const name = r === "/" ? "home" : r.slice(1).replace(/\//g, "-");
    await page.screenshot({ path: `${out}/${scheme}-${scenario}-${name}.png`, fullPage: true });
    console.log("captured", scheme, name);
  }
  await ctx.close();
}
await browser.close();

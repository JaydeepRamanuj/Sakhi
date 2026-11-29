import { timingSafeEqual } from "node:crypto";
import { localParts, isDue } from "@/lib/push/schedule";
import { json, pushConfig, sendPush } from "@/lib/push/server";
import { getPushStore } from "@/lib/push/store";

/**
 * Called every 30 minutes by the GitHub Actions cron (.github/workflows/push-tick.yml)
 * with `Authorization: Bearer $CRON_SECRET`. Sends a content-free nudge to every
 * subscription whose chosen time falls in this window, at most once per local day.
 */
function authorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const got = req.headers.get("authorization") ?? "";
  const want = `Bearer ${secret}`;
  return got.length === want.length && timingSafeEqual(Buffer.from(got), Buffer.from(want));
}

async function tick(req: Request) {
  if (!authorized(req)) return json({ error: "unauthorized" }, 401);
  if (!pushConfig()) return json({ error: "push not configured" }, 503);
  const store = getPushStore();
  const now = new Date();
  const subs = await store.list();
  let sent = 0;
  let gone = 0;
  for (const sub of subs) {
    if (!isDue(sub.time, sub.timezone, now)) continue;
    const { date } = localParts(now, sub.timezone);
    if (!(await store.markSent(sub.endpoint, date))) continue;
    const r = await sendPush(sub, { t: "nudge" });
    if (r === "sent") sent++;
    if (r === "gone") gone++;
  }
  return json({ ok: true, total: subs.length, sent, gone });
}

export const POST = tick;
export const GET = tick; // Vercel Cron uses GET

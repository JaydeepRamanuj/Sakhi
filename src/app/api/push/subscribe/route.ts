import { json, parseSubscribeBody, pushConfig } from "@/lib/push/server";
import { getPushStore } from "@/lib/push/store";

/** Stores a push subscription + timezone + time. Nothing else is accepted (05 rule 4). */
export async function POST(req: Request) {
  if (!pushConfig()) return json({ error: "push not configured" }, 503);
  const parsed = parseSubscribeBody(await req.json().catch(() => null));
  if (!parsed) return json({ error: "invalid subscription" }, 400);
  await getPushStore().upsert({ ...parsed, createdAt: Date.now() });
  return json({ ok: true });
}

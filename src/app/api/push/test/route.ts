import { json, parseSubscribeBody, pushConfig, sendPush } from "@/lib/push/server";

/** Sends one test notification to the caller's own subscription. */
export async function POST(req: Request) {
  if (!pushConfig()) return json({ error: "push not configured" }, 503);
  const parsed = parseSubscribeBody(await req.json().catch(() => null));
  if (!parsed) return json({ error: "invalid subscription" }, 400);
  const result = await sendPush(parsed, { t: "test" });
  return json({ result }, result === "sent" ? 200 : 502);
}

import { json } from "@/lib/push/server";
import { getPushStore } from "@/lib/push/store";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { endpoint?: unknown } | null;
  if (typeof body?.endpoint !== "string") return json({ error: "invalid" }, 400);
  await getPushStore().remove(body.endpoint);
  return json({ ok: true });
}

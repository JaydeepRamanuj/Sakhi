import "server-only";
import webpush from "web-push";
import { isValidTimeZone, TIME_RE } from "./schedule";
import { getPushStore, type PushRecord } from "./store";

export type PushConfig = { publicKey: string; privateKey: string; subject: string };

export function pushConfig(): PushConfig | null {
  const publicKey = process.env.VAPID_PUBLIC_KEY ?? process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT ?? "mailto:sakhi@example.invalid";
  if (!publicKey || !privateKey) return null;
  return { publicKey, privateKey, subject };
}

let configured = false;
function ensureConfigured(cfg: PushConfig) {
  if (configured) return;
  webpush.setVapidDetails(cfg.subject, cfg.publicKey, cfg.privateKey);
  configured = true;
}

export type NudgePayload = { t: "nudge" | "test" };

/** Sends a content-free push. Deletes the subscription if the push service says it's gone. */
export async function sendPush(rec: Pick<PushRecord, "endpoint" | "keys">, payload: NudgePayload): Promise<"sent" | "gone" | "error"> {
  const cfg = pushConfig();
  if (!cfg) return "error";
  ensureConfigured(cfg);
  try {
    await webpush.sendNotification({ endpoint: rec.endpoint, keys: rec.keys }, JSON.stringify(payload), {
      TTL: 60 * 60 * 6,
      urgency: "normal",
    });
    return "sent";
  } catch (e) {
    const status = (e as { statusCode?: number }).statusCode;
    if (status === 404 || status === 410) {
      await getPushStore().remove(rec.endpoint);
      return "gone";
    }
    return "error";
  }
}

/** Validates the body of POST /api/push/subscribe. Returns null when invalid. */
export function parseSubscribeBody(body: unknown): Omit<PushRecord, "createdAt"> | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const sub = b.subscription as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } } | undefined;
  const endpoint = sub?.endpoint;
  const p256dh = sub?.keys?.p256dh;
  const auth = sub?.keys?.auth;
  const timezone = b.timezone;
  const time = b.time;
  if (typeof endpoint !== "string" || !endpoint.startsWith("https://") || endpoint.length > 1024) return null;
  if (typeof p256dh !== "string" || typeof auth !== "string" || p256dh.length > 200 || auth.length > 100) return null;
  if (typeof timezone !== "string" || !isValidTimeZone(timezone)) return null;
  if (typeof time !== "string" || !TIME_RE.test(time)) return null;
  return { endpoint, keys: { p256dh, auth }, timezone, time };
}

export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

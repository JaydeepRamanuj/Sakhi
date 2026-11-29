"use client";

/** Browser side of push (04-architecture §6). Sends only subscription + timezone + time. */

export type PushAvailability = "unsupported" | "unconfigured" | "denied" | "available";

export function pushSupported(): boolean {
  return typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

async function serverConfig(): Promise<{ enabled: boolean; publicKey: string | null }> {
  try {
    const r = await fetch("/api/push/config", { cache: "no-store" });
    if (!r.ok) return { enabled: false, publicKey: null };
    return await r.json();
  } catch {
    return { enabled: false, publicKey: null };
  }
}

export async function pushAvailability(): Promise<PushAvailability> {
  if (!pushSupported()) return "unsupported";
  const cfg = await serverConfig();
  if (!cfg.enabled) return "unconfigured";
  if (Notification.permission === "denied") return "denied";
  return "available";
}

function urlBase64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

async function registration(): Promise<ServiceWorkerRegistration> {
  const existing = await navigator.serviceWorker.getRegistration("/");
  if (existing) return existing;
  return navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
}

const timezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

function body(sub: PushSubscription, time: string) {
  return JSON.stringify({ subscription: sub.toJSON(), timezone: timezone(), time });
}

/** Asks permission (if needed), subscribes and registers with the server. */
export async function enablePush(time: string): Promise<"ok" | "denied" | "unavailable"> {
  if (!pushSupported()) return "unavailable";
  const cfg = await serverConfig();
  if (!cfg.enabled || !cfg.publicKey) return "unavailable";
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return "denied";
  const reg = await registration();
  await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(cfg.publicKey) });
  }
  const r = await fetch("/api/push/subscribe", { method: "POST", headers: { "content-type": "application/json" }, body: body(sub, time) });
  return r.ok ? "ok" : "unavailable";
}

/** Updates the preferred time (re-sends the same subscription). */
export async function updatePushTime(time: string): Promise<boolean> {
  const sub = await currentSubscription();
  if (!sub) return false;
  const r = await fetch("/api/push/subscribe", { method: "POST", headers: { "content-type": "application/json" }, body: body(sub, time) });
  return r.ok;
}

export async function disablePush(): Promise<void> {
  const sub = await currentSubscription();
  if (!sub) return;
  await fetch("/api/push/unsubscribe", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ endpoint: sub.endpoint }),
  }).catch(() => {});
  await sub.unsubscribe().catch(() => {});
}

export async function sendTestPush(time: string): Promise<boolean> {
  const sub = await currentSubscription();
  if (!sub) return false;
  const r = await fetch("/api/push/test", { method: "POST", headers: { "content-type": "application/json" }, body: body(sub, time) });
  return r.ok;
}

async function currentSubscription(): Promise<PushSubscription | null> {
  if (!pushSupported()) return null;
  const reg = await navigator.serviceWorker.getRegistration("/");
  return (await reg?.pushManager.getSubscription()) ?? null;
}

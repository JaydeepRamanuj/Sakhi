import { connection } from "next/server";
import { json, pushConfig } from "@/lib/push/server";

/** Tells the app whether push is available and which VAPID public key to use. */
export async function GET() {
  await connection();
  const cfg = pushConfig();
  return json({ enabled: !!cfg, publicKey: cfg?.publicKey ?? null });
}

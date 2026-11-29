import "server-only";
import { createHash } from "node:crypto";
import { Redis } from "@upstash/redis";

/**
 * Push subscription storage. Holds ONLY what is needed to send a content-free
 * nudge: endpoint + keys, timezone, preferred time (05-privacy-security rule 4).
 */
export type PushRecord = {
  endpoint: string;
  keys: { p256dh: string; auth: string };
  timezone: string;
  time: string; // HH:mm
  createdAt: number;
};

export interface PushStore {
  upsert(rec: PushRecord): Promise<void>;
  remove(endpoint: string): Promise<void>;
  list(): Promise<PushRecord[]>;
  /** Returns true if this (endpoint, local date) was not marked before. */
  markSent(endpoint: string, localDate: string): Promise<boolean>;
}

export const endpointId = (endpoint: string) => createHash("sha256").update(endpoint).digest("hex").slice(0, 32);

class UpstashStore implements PushStore {
  constructor(private redis: Redis) {}
  async upsert(rec: PushRecord) {
    await this.redis.hset("sakhi:subs", { [endpointId(rec.endpoint)]: JSON.stringify(rec) });
  }
  async remove(endpoint: string) {
    await this.redis.hdel("sakhi:subs", endpointId(endpoint));
  }
  async list() {
    const all = (await this.redis.hgetall<Record<string, PushRecord | string>>("sakhi:subs")) ?? {};
    return Object.values(all).map((v) => (typeof v === "string" ? (JSON.parse(v) as PushRecord) : v));
  }
  async markSent(endpoint: string, localDate: string) {
    const res = await this.redis.set(`sakhi:sent:${endpointId(endpoint)}:${localDate}`, 1, { nx: true, ex: 60 * 60 * 36 });
    return res === "OK";
  }
}

/** Dev/test fallback. Not durable — never used when Upstash is configured. */
class MemoryStore implements PushStore {
  subs = new Map<string, PushRecord>();
  sent = new Set<string>();
  async upsert(rec: PushRecord) {
    this.subs.set(endpointId(rec.endpoint), rec);
  }
  async remove(endpoint: string) {
    this.subs.delete(endpointId(endpoint));
  }
  async list() {
    return [...this.subs.values()];
  }
  async markSent(endpoint: string, localDate: string) {
    const k = `${endpointId(endpoint)}:${localDate}`;
    if (this.sent.has(k)) return false;
    this.sent.add(k);
    return true;
  }
}

const g = globalThis as unknown as { __sakhiPushStore?: PushStore };

export function getPushStore(): PushStore {
  if (g.__sakhiPushStore) return g.__sakhiPushStore;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  g.__sakhiPushStore = url && token ? new UpstashStore(new Redis({ url, token })) : new MemoryStore();
  return g.__sakhiPushStore;
}

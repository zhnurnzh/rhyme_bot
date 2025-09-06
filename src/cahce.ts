
import { createClient, RedisClientType } from "redis";
import { config } from "./config";

let client: RedisClientType | null = null;

export async function connectRedis() {
  if (client && client.isOpen) return client;

  client = createClient({ url: config.redisUrl });

  client.on("error", (err) => {
    console.error("❌ Redis error:", err);
  });

  await client.connect();
  console.log("✅ Redis connected");
  return client;
}


export async function cacheGet<T = unknown>(key: string): Promise<T | null> {
  if (!client || !client.isOpen) await connectRedis();
  const raw = await client!.get(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {

    return raw as unknown as T;
  }
}


export async function cacheSet(
  key: string,
  value: unknown,
  ttlSec = config.cacheTtl
): Promise<void> {
  if (!client || !client.isOpen) await connectRedis();
  const payload = JSON.stringify(value);
  await client!.set(key, payload, { EX: ttlSec });
}


export async function cacheDel(key: string): Promise<void> {
  if (!client || !client.isOpen) await connectRedis();
  await client!.del(key);
}


export async function cachePing(): Promise<string> {
  if (!client || !client.isOpen) await connectRedis();
  return client!.ping();
}


export async function disconnectRedis() {
  if (client && client.isOpen) {
    await client.quit();
    console.log("👋 Redis disconnected");
  }
}

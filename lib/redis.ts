import crypto from "crypto";
import { Redis } from "@upstash/redis";
import type { AdminAnalyticsData, AnalyticsSiteStats } from "../types/content";
import { clampClapDelta, parseRedisHashCounts } from "./gallery";

const REDIS_KEYS = {
  CLAPS: "galeri:claps",
  VIEWS: "galeri:views",
  SERVICE_CLICKS: "services:clicks",
  SITE_STATS: "site:stats",
} as const;

const DAILY_IP_CLAP_LIMIT_PER_ITEM = 20;
const CLAP_CAP_TTL_SECONDS = 86400;

const RECORD_CLAP_SCRIPT = `
local capKey = KEYS[1]
local clapKey = KEYS[2]
local itemField = ARGV[1]
local safeDelta = tonumber(ARGV[2])
local dailyLimit = tonumber(ARGV[3])
local ttlSeconds = tonumber(ARGV[4])

local usedToday = tonumber(redis.call("GET", capKey) or "0") or 0
local remaining = dailyLimit - usedToday
if remaining <= 0 then
  local current = tonumber(redis.call("HGET", clapKey, itemField) or "0") or 0
  return { current, 1 }
end

local appliedDelta = math.min(safeDelta, remaining)
local newCount = redis.call("HINCRBY", clapKey, itemField, appliedDelta)
redis.call("INCRBY", capKey, appliedDelta)
if redis.call("TTL", capKey) < 0 then
  redis.call("EXPIRE", capKey, ttlSeconds)
end

local limited = appliedDelta < safeDelta and 1 or 0
return { newCount, limited }
`;

let cachedRedis: Redis | null | undefined;

/**
 * Lazily creates an Upstash Redis client if KV env vars are available.
 * Returns null cleanly when running without Redis credentials.
 */
function getRedisClient(): Redis | null {
  if (cachedRedis !== undefined) {
    return cachedRedis;
  }

  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;

  if (!url || !token) {
    cachedRedis = null;
    return cachedRedis;
  }

  cachedRedis = new Redis({ url, token });
  return cachedRedis;
}

/**
 * Hashes a client IP so raw addresses are never stored in Redis keys.
 */
export function hashClientIp(ip: string): string {
  const salt = process.env.KV_REST_API_TOKEN?.slice(0, 12) || "im-nafis";
  return crypto
    .createHash("sha256")
    .update(`${salt}:${ip}`)
    .digest("hex")
    .slice(0, 16);
}

/**
 * Reads all gallery clap counts in a single Upstash REST request (`HGETALL`)
 * with Next.js ISR caching (`revalidate: 30`) so `/` and `/galeri` stay statically cached.
 * Returns `{}` on errors or unconfigured Redis so public pages never fail.
 */
export async function getPublicClaps(): Promise<Record<string, number>> {
  const url = process.env.KV_REST_API_URL?.replace(/\/+$/, "");
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) return {};

  try {
    const response = await fetch(
      `${url}/hgetall/${encodeURIComponent(REDIS_KEYS.CLAPS)}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        next: { revalidate: 30 },
      },
    );

    if (!response.ok) {
      return {};
    }

    const payload = (await response.json()) as { result?: unknown };
    return parseRedisHashCounts(payload?.result);
  } catch (error) {
    console.error("Redis getPublicClaps error:", error);
    return {};
  }
}

/**
 * Increments a single hash metric counter (`INCR` equivalent in hash).
 */
export async function incrementMetricField(
  bucket: "views" | "service_clicks" | "site_stats",
  field: string,
): Promise<void> {
  const redis = getRedisClient();
  if (!redis) return;

  const key =
    bucket === "views"
      ? REDIS_KEYS.VIEWS
      : bucket === "service_clicks"
        ? REDIS_KEYS.SERVICE_CLICKS
        : REDIS_KEYS.SITE_STATS;

  try {
    await redis.hincrby(key, field, 1);
  } catch (error) {
    console.error("Redis incrementMetricField error:", error);
  }
}

/**
 * Records a batched clap increment for an item, enforcing a daily per-IP ceiling
 * so automated requests cannot inflate counts or exhaust free-tier limits.
 */
export async function recordClapBatch(
  itemId: number,
  requestedDelta: number,
  ipHash: string,
): Promise<{ count: number; limited: boolean; fallback?: boolean }> {
  const redis = getRedisClient();
  const safeDelta = clampClapDelta(requestedDelta);

  if (!redis) {
    return { count: 0, limited: false, fallback: true };
  }

  try {
    if (safeDelta <= 0) {
      const current = Number(
        (await redis.hget<number | string>(REDIS_KEYS.CLAPS, String(itemId))) ??
          0,
      );
      return { count: Number.isFinite(current) ? current : 0, limited: false };
    }

    const capKey = `clap_cap:${ipHash}:${itemId}`;
    const result = await redis.eval<[string, number, number, number], [number, number]>(
      RECORD_CLAP_SCRIPT,
      [capKey, REDIS_KEYS.CLAPS],
      [String(itemId), safeDelta, DAILY_IP_CLAP_LIMIT_PER_ITEM, CLAP_CAP_TTL_SECONDS],
    );

    const newCount = Number(result?.[0] ?? 0);
    const isLimited = Number(result?.[1] ?? 0) === 1;

    return {
      count: Number.isFinite(newCount) ? newCount : 0,
      limited: isLimited,
    };
  } catch (error) {
    console.error("Redis recordClapBatch error:", error);
    return { count: 0, limited: false, fallback: true };
  }
}

/**
 * Fetches full analytics snapshot for `/admin` using a single Redis pipeline.
 */
export async function getAdminAnalytics(): Promise<AdminAnalyticsData> {
  const redis = getRedisClient();

  const emptyStats: AnalyticsSiteStats = {
    home_views: 0,
    galeri_page_views: 0,
    sifan_tours: 0,
  };

  if (!redis) {
    return {
      redisConfigured: false,
      siteStats: emptyStats,
      claps: {},
      views: {},
      serviceClicks: {},
    };
  }

  try {
    const pipe = redis.pipeline();
    pipe.hgetall(REDIS_KEYS.SITE_STATS);
    pipe.hgetall(REDIS_KEYS.CLAPS);
    pipe.hgetall(REDIS_KEYS.VIEWS);
    pipe.hgetall(REDIS_KEYS.SERVICE_CLICKS);

    const results = await pipe.exec<
      [
        Record<string, unknown> | null,
        Record<string, unknown> | null,
        Record<string, unknown> | null,
        Record<string, unknown> | null,
      ]
    >();

    const rawSite = parseRedisHashCounts(results?.[0]);

    return {
      redisConfigured: true,
      siteStats: {
        home_views: rawSite.home_views ?? 0,
        galeri_page_views: rawSite.galeri_page_views ?? 0,
        sifan_tours: rawSite.sifan_tours ?? 0,
      },
      claps: parseRedisHashCounts(results?.[1]),
      views: parseRedisHashCounts(results?.[2]),
      serviceClicks: parseRedisHashCounts(results?.[3]),
    };
  } catch (error) {
    console.error("Redis getAdminAnalytics error:", error);
    return {
      redisConfigured: true,
      siteStats: emptyStats,
      claps: {},
      views: {},
      serviceClicks: {},
    };
  }
}

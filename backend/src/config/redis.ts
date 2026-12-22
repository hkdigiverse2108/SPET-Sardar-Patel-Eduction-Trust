import Redis from 'ioredis';
import { ENV } from './env';

export const redisClient = new Redis({
  host: ENV.REDIS_HOST,
  port: ENV.REDIS_PORT,
  maxRetriesPerRequest: 2,
  retryStrategy(times) {
    if (times > 2) return null;
    return Math.min(times * 200, 1000);
  },
});

redisClient.on('connect', () => {
  console.log(`[Redis] Connected to ${ENV.REDIS_HOST}:${ENV.REDIS_PORT}`);
});

redisClient.on('error', (err) => {
  console.warn('[Redis] Connection warning:', err.message);
});

export function buildCacheKey(prefix: string, params: Record<string, any> = {}): string {
  const sorted = Object.keys(params)
    .sort()
    .map((k) => `${k}=${String(params[k])}`)
    .join('&');
  return sorted ? `${prefix}:${sorted}` : prefix;
}

export async function getCache<T>(key: string): Promise<T | null> {
  try {
    if (redisClient.status !== 'ready') return null;
    const raw = await redisClient.get(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function setCache(key: string, value: unknown, ttlSeconds = ENV.REDIS_TTL_SECONDS): Promise<void> {
  try {
    if (redisClient.status !== 'ready') return;
    await redisClient.set(key, JSON.stringify(value), 'EX', ttlSeconds);
  } catch {
    // Non-fatal cache error
  }
}

export async function delCacheByPattern(pattern: string): Promise<void> {
  try {
    if (redisClient.status !== 'ready') return;
    const keys = await redisClient.keys(pattern);
    if (keys.length > 0) {
      await redisClient.del(...keys);
    }
  } catch {
    // Non-fatal cache error
  }
}

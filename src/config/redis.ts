import Redis from 'ioredis';
import { config } from './index';

let redis: Redis | null = null;
let connected = false;

export function getRedisClient(): Redis | null {
  return redis;
}

export function isRedisConnected(): boolean {
  return connected && redis !== null && redis.status === 'ready';
}

export async function connectRedis(): Promise<void> {
  if (redis) return;

  try {
    redis = new Redis(config.redis.url, {
      maxRetriesPerRequest: 1,
      retryStrategy(times) {
        if (times > 0) return null;
        return 100;
      },
      lazyConnect: true,
      enableOfflineQueue: false,
    });

    await redis.connect();
    connected = true;
    console.log('[Redis] Connected');
  } catch (err: any) {
    console.warn('[Redis] Not available:', err.message);
    redis = null;
    connected = false;
  }
}

export async function closeRedisConnection(): Promise<void> {
  if (redis) {
    try {
      await redis.quit();
    } catch {
      // Ignore errors during disconnect
    }
    redis = null;
    connected = false;
    console.log('[Redis] Connection closed');
  }
}

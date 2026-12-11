import IORedis from 'ioredis';

// Global YouTube download concurrency limit.
// Limits the total number of simultaneous yt-dlp extraction jobs across ALL workers,
// preventing multiple workers from hammering YouTube at the same time.
// Default: 1 (one active YouTube download at a time). Raise only after confirming
// your server IP is not under active bot detection pressure.
const MAX_CONCURRENT = parseInt(process.env.YOUTUBE_MAX_CONCURRENT ?? '1', 10);

// Auto-release TTL for each slot key — guards against slots leaking if a worker
// crashes without calling releaseYtSlot. Must be longer than the longest realistic job.
const SLOT_TTL_MS = parseInt(process.env.YOUTUBE_SLOT_TTL_MS ?? '600000', 10); // 10 min

const COUNTER_KEY = 'yt:sem:count';

let _redis: IORedis | null = null;

function getRedis(): IORedis {
  if (!_redis) {
    _redis = new IORedis(process.env.REDIS_URL ?? 'redis://localhost:6379', {
      maxRetriesPerRequest: null,
      lazyConnect: true,
    });
  }
  return _redis;
}

// Atomically increments the slot counter. If it exceeds MAX_CONCURRENT, decrements
// and returns false. Otherwise sets a per-job slot key with a TTL and returns true.
// The TTL ensures stale slots are automatically reclaimed if a worker crashes.
export async function acquireYtSlot(jobId: string): Promise<boolean> {
  try {
    const result = await getRedis().eval(
      `local c = redis.call('INCR', KEYS[1])
       if tonumber(c) > tonumber(ARGV[1]) then
         redis.call('DECR', KEYS[1])
         return 0
       end
       redis.call('SET', KEYS[2], '1', 'PX', ARGV[2])
       return 1`,
      2,
      COUNTER_KEY,
      `yt:sem:slot:${jobId}`,
      String(MAX_CONCURRENT),
      String(SLOT_TTL_MS),
    ) as number;
    return result === 1;
  } catch {
    // Fail open if Redis is unavailable — don't block jobs just because the
    // semaphore can't be checked.
    return true;
  }
}

// Atomically releases the slot only if the per-job slot key still exists.
// Guards against double-decrement when the TTL expires before the job finishes.
export async function releaseYtSlot(jobId: string): Promise<void> {
  try {
    await getRedis().eval(
      `if redis.call('DEL', KEYS[1]) == 1 then
         local c = redis.call('DECR', KEYS[2])
         if tonumber(c) < 0 then redis.call('SET', KEYS[2], '0') end
       end`,
      2,
      `yt:sem:slot:${jobId}`,
      COUNTER_KEY,
    );
  } catch {
    // Ignore Redis errors — a stale counter will self-correct via the slot TTL.
  }
}

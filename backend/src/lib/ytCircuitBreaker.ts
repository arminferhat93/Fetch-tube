import IORedis from 'ioredis';

// Redis keys
const CIRCUIT_KEY = 'yt:circuit:open';
const COUNTER_KEY = 'yt:circuit:bot_errors';

// Number of BOT_DETECTION errors within the counter window before the circuit opens.
const THRESHOLD = parseInt(process.env.YOUTUBE_CIRCUIT_THRESHOLD ?? '5', 10);

// How long (ms) the circuit stays open once tripped, and how long the error
// counter window lasts before it resets. Same value for both keeps the logic simple.
const TTL_MS = parseInt(process.env.YOUTUBE_CIRCUIT_TTL_MS ?? '300000', 10); // 5 min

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

// Returns true when the circuit is open (too many recent BOT_DETECTION errors).
// Fails open (returns false) if Redis is unavailable — don't block downloads
// just because the circuit breaker itself can't be checked.
export async function isCircuitOpen(): Promise<boolean> {
  try {
    return (await getRedis().exists(CIRCUIT_KEY)) === 1;
  } catch {
    return false;
  }
}

// Called each time a BOT_DETECTION error is returned by yt-dlp.
// Increments a TTL-bounded counter; trips the circuit once THRESHOLD is reached.
export async function recordBotDetection(): Promise<void> {
  try {
    const r = getRedis();
    const count = await r.incr(COUNTER_KEY);
    if (count === 1) {
      // Start the counter TTL window on first error.
      await r.expire(COUNTER_KEY, Math.ceil(TTL_MS / 1000));
    }
    if (count >= THRESHOLD) {
      await r.set(CIRCUIT_KEY, '1', 'PX', TTL_MS);
      process.stderr.write(
        `[ytCircuitBreaker] Circuit opened after ${count} BOT_DETECTION errors — blocking new YouTube jobs for ${TTL_MS / 1000}s\n`,
      );
    }
  } catch {
    // Ignore Redis errors — circuit breaker failure should never stop downloads.
  }
}

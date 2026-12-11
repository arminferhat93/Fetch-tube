import IORedis from 'ioredis';

// ── Proxy pool ────────────────────────────────────────────────────────────────
//
// Maintains a list of proxy URLs and tracks which ones are temporarily banned
// (after a BOT_DETECTION or HTTP_403 response). Implements the core retry
// logic from the yt-dlp-proxy project: rotate to a different proxy when
// one is blocked, back off banned proxies for a configurable TTL.
//
// Configuration:
//   YTDLP_PROXY_LIST  Comma-separated proxy URLs, e.g.:
//                       http://user:pass@host1:8080,http://user:pass@host2:8080
//                     Takes precedence over YTDLP_PROXY when set.
//   YTDLP_PROXY       Single proxy URL (backward compat). Used as a 1-item pool
//                     when YTDLP_PROXY_LIST is not set.
//   YTDLP_PROXY_BAN_TTL_MS
//                     How long a proxy stays banned after a failure (ms).
//                     Default: 300000 (5 minutes).
//
// NOTE: free proxy lists (GitHub, OnWorks, SandVPN) almost exclusively contain
// datacenter IPs and will not reliably bypass YouTube's bot detection. For
// consistent results, populate YTDLP_PROXY_LIST with residential proxy URLs
// from a commercial provider (Bright Data, Oxylabs, Smartproxy, IPRoyal, etc.).

const BAN_TTL_MS = parseInt(process.env.YTDLP_PROXY_BAN_TTL_MS ?? '300000', 10);
const BAN_KEY_PREFIX = 'yt:proxy:ban:';

// Pool is loaded once at startup from env.
function loadPool(): string[] {
  const list = process.env.YTDLP_PROXY_LIST ?? '';
  if (list.trim()) {
    return list.split(',').map(s => s.trim()).filter(Boolean);
  }
  const single = process.env.YTDLP_PROXY ?? '';
  return single.trim() ? [single.trim()] : [];
}

export const proxyPool: readonly string[] = loadPool();

// Round-robin cursor — advances after each getProxy() call so consecutive jobs
// get different proxies. In-process state; with YOUTUBE_MAX_CONCURRENT=1 there
// is effectively one job at a time so there is no race condition.
let _cursor = 0;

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

// Stable key for a proxy URL — avoids storing raw credentials in Redis keys.
function banKey(proxy: string): string {
  return BAN_KEY_PREFIX + Buffer.from(proxy).toString('base64url');
}

// Returns the next non-banned proxy from the pool, or undefined if the pool
// is empty. If all proxies are currently banned, returns the first one anyway
// (better to retry a banned proxy than to fail without trying).
export async function getProxy(): Promise<string | undefined> {
  if (proxyPool.length === 0) return undefined;
  if (proxyPool.length === 1) return proxyPool[0];

  const r = getRedis();
  for (let i = 0; i < proxyPool.length; i++) {
    const idx = (_cursor + i) % proxyPool.length;
    const proxy = proxyPool[idx];
    try {
      const banned = await r.exists(banKey(proxy));
      if (!banned) {
        _cursor = (idx + 1) % proxyPool.length;
        return proxy;
      }
    } catch {
      // Redis unavailable — ignore ban state and use this proxy
      _cursor = (idx + 1) % proxyPool.length;
      return proxy;
    }
  }

  // All proxies banned — return at current cursor, let the job attempt anyway
  const fallback = proxyPool[_cursor % proxyPool.length];
  _cursor = (_cursor + 1) % proxyPool.length;
  return fallback;
}

// Temporarily bans a proxy after a BOT_DETECTION or HTTP_403 failure.
// The proxy will be skipped by getProxy() until the TTL expires.
export async function banProxy(proxy: string, ttlMs = BAN_TTL_MS): Promise<void> {
  try {
    await getRedis().set(banKey(proxy), '1', 'PX', ttlMs);
  } catch {
    // Ignore — if Redis is down, banning doesn't work but downloads can still run
  }
}

// Returns true if the pool has at least one proxy configured.
export function hasProxyPool(): boolean {
  return proxyPool.length > 0;
}

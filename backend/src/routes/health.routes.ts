import { Router } from 'express';
import http from 'http';
import { spawn } from 'child_process';
import { redisConnection } from '../queues/download.queue';

const router = Router();

// Returns the yt-dlp version string or null if the binary is not found.
function getYtDlpVersion(): Promise<string | null> {
  return new Promise((resolve) => {
    const p = spawn('yt-dlp', ['--version']);
    let out = '';
    p.stdout.on('data', (c: Buffer) => { out += c.toString(); });
    p.on('error', () => resolve(null));
    p.on('close', (code) => resolve(code === 0 ? out.trim() : null));
  });
}

// Checks whether the bgutil provider HTTP endpoint responds within 5 s.
// Returns the HTTP status code, or null on connection failure/timeout.
function checkProviderHttp(url: string): Promise<number | null> {
  return new Promise((resolve) => {
    const req = http.get(url, (res) => {
      res.resume();
      resolve(res.statusCode ?? null);
    });
    req.setTimeout(5_000, () => { req.destroy(); resolve(null); });
    req.on('error', () => resolve(null));
  });
}

// GET /api/health
// Returns component status for Redis, yt-dlp binary, and the bgutil PO token provider.
// HTTP 200 = all required components healthy.
// HTTP 503 = one or more required components unavailable.
router.get('/health', async (_req, res) => {
  const [ytdlpVersion, redisOk] = await Promise.all([
    getYtDlpVersion(),
    redisConnection.ping().then(() => true).catch(() => false),
  ]);

  const providerUrl = process.env.PO_TOKEN_PROVIDER_URL ?? null;
  let providerStatus: number | null | 'unconfigured' = 'unconfigured';
  if (providerUrl) {
    providerStatus = await checkProviderHttp(providerUrl);
  }

  const providerOk = providerStatus === 'unconfigured' || (typeof providerStatus === 'number' && providerStatus < 500);
  const healthy = !!ytdlpVersion && redisOk && providerOk;

  res.status(healthy ? 200 : 503).json({
    status:  healthy ? 'ok' : 'degraded',
    components: {
      ytdlp: {
        status:  ytdlpVersion ? 'ok' : 'unavailable',
        version: ytdlpVersion ?? null,
      },
      redis: {
        status: redisOk ? 'ok' : 'unavailable',
      },
      bgutilProvider: {
        status: providerStatus === 'unconfigured'
          ? 'unconfigured'
          : providerStatus !== null && providerStatus < 500
            ? 'ok'
            : 'unavailable',
        url:        providerUrl,
        httpStatus: typeof providerStatus === 'number' ? providerStatus : null,
      },
    },
  });
});

export = router;

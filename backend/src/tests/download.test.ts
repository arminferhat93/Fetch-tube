/**
 * Unit tests for yt-dlp error classification and argument construction.
 * Run with: node --import tsx --test src/tests/download.test.ts
 *
 * These tests run without a live Redis or yt-dlp binary — they exercise
 * only pure classification and configuration logic.
 */
import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';

import { classifyStderr, isPermanentError, PERMANENT_ERROR_CODES, buildPotArgs, buildAuthArgs, buildThrottleArgs, buildProxyArgs } from '../download/download-mp3';

// ── classifyStderr — permanent content restrictions ──────────────────────────

describe('classifyStderr — permanent content restrictions', () => {
  it('classifies private videos', () => {
    const r = classifyStderr('ERROR: [youtube] abc: This video is private', 1);
    assert.equal(r.errorCode, 'PRIVATE_VIDEO');
  });

  it('classifies age-restricted videos', () => {
    const r = classifyStderr('ERROR: age-restricted content requires sign-in', 1);
    assert.equal(r.errorCode, 'AGE_RESTRICTED');
  });

  it('classifies membership-only videos', () => {
    const r = classifyStderr('ERROR: This video is members-only', 1);
    assert.equal(r.errorCode, 'MEMBERSHIP_REQUIRED');
  });

  it('classifies membership-required videos', () => {
    const r = classifyStderr('ERROR: membership required to view this video', 1);
    assert.equal(r.errorCode, 'MEMBERSHIP_REQUIRED');
  });

  it('classifies geo-restricted videos (country)', () => {
    const r = classifyStderr('ERROR: This video is not available in your country', 1);
    assert.equal(r.errorCode, 'GEO_RESTRICTED');
  });

  it('classifies geo-restricted videos (geo-block)', () => {
    const r = classifyStderr('ERROR: geo-blocked content', 1);
    assert.equal(r.errorCode, 'GEO_RESTRICTED');
  });

  it('classifies post-live stream recordings', () => {
    const r = classifyStderr('ERROR: This live stream recording is not available. Livestream has ended and is being processed', 1);
    assert.equal(r.errorCode, 'VIDEO_UNAVAILABLE');
  });

  it('classifies UNPLAYABLE player status', () => {
    const r = classifyStderr('[youtube] abc: mweb player response playability status: UNPLAYABLE', 1);
    assert.equal(r.errorCode, 'VIDEO_UNAVAILABLE');
  });

  it('classifies removed videos', () => {
    const r = classifyStderr('ERROR: This video has been removed', 1);
    assert.equal(r.errorCode, 'VIDEO_UNAVAILABLE');
  });
});

// ── classifyStderr — bot-challenge errors ────────────────────────────────────

describe('classifyStderr — bot-challenge errors', () => {
  it('classifies bot detection (Sign in to confirm)', () => {
    const r = classifyStderr("ERROR: Sign in to confirm you're not a bot", 1);
    assert.equal(r.errorCode, 'BOT_DETECTION');
  });

  it('classifies bot detection (Use --cookies prompt)', () => {
    const r = classifyStderr('ERROR: Use --cookies to authenticate', 1);
    assert.equal(r.errorCode, 'BOT_DETECTION');
  });

  it('classifies LOGIN_REQUIRED from mweb player status as LOGIN_REQUIRED (not BOT_DETECTION)', () => {
    // playability status: LOGIN_REQUIRED = GVS PO Token binding experiment
    const r = classifyStderr('[youtube] abc: mweb player response playability status: LOGIN_REQUIRED', 1);
    assert.equal(r.errorCode, 'LOGIN_REQUIRED');
  });

  it('classifies generic LOGIN_REQUIRED text as LOGIN_REQUIRED', () => {
    const r = classifyStderr('ERROR: [youtube] abc: LOGIN_REQUIRED', 1);
    assert.equal(r.errorCode, 'LOGIN_REQUIRED');
  });

  it('classifies rate limiting (429)', () => {
    const r = classifyStderr('ERROR: HTTP Error 429: Too Many Requests', 1);
    assert.equal(r.errorCode, 'RATE_LIMITED');
  });

  it('classifies rate limiting (Too Many Requests text)', () => {
    const r = classifyStderr('ERROR: Too Many Requests', 1);
    assert.equal(r.errorCode, 'RATE_LIMITED');
  });

  it('classifies format unavailable as BOT_DETECTION (soft IP block)', () => {
    const r = classifyStderr('ERROR: [youtube] abc: Requested format is not available. Use --list-formats for a list of available formats', 1);
    assert.equal(r.errorCode, 'BOT_DETECTION');
  });

  it('classifies page-reload challenge as BOT_DETECTION', () => {
    const r = classifyStderr('ERROR: [youtube] abc: The page needs to be reloaded.', 1);
    assert.equal(r.errorCode, 'BOT_DETECTION');
  });
});

// ── classifyStderr — network errors ─────────────────────────────────────────

describe('classifyStderr — network errors', () => {
  it('classifies connection timeout as NETWORK_TIMEOUT', () => {
    const r = classifyStderr('ERROR: Read timed out', 1);
    assert.equal(r.errorCode, 'NETWORK_TIMEOUT');
  });

  it('classifies ReadTimeout as NETWORK_TIMEOUT', () => {
    const r = classifyStderr('ERROR: ReadTimeoutError: HTTPSConnectionPool', 1);
    assert.equal(r.errorCode, 'NETWORK_TIMEOUT');
  });

  it('classifies connection refused as NETWORK_ERROR', () => {
    const r = classifyStderr('ERROR: Connection refused', 1);
    assert.equal(r.errorCode, 'NETWORK_ERROR');
  });

  it('classifies unable to connect as NETWORK_ERROR', () => {
    const r = classifyStderr('ERROR: Unable to connect to YouTube', 1);
    assert.equal(r.errorCode, 'NETWORK_ERROR');
  });
});

// ── classifyStderr — infrastructure failures ─────────────────────────────────

describe('classifyStderr — infrastructure failures', () => {
  it('classifies PO token provider connection error as PO_TOKEN_PROVIDER_UNAVAILABLE', () => {
    const r = classifyStderr('ERROR: pot-provider connection refused to bgutil host', 1);
    assert.equal(r.errorCode, 'PO_TOKEN_PROVIDER_UNAVAILABLE');
  });

  it('classifies PO token generation error as PO_TOKEN_GENERATION_FAILED', () => {
    const r = classifyStderr('ERROR: pot-provider returned an error generating token', 1);
    assert.equal(r.errorCode, 'PO_TOKEN_GENERATION_FAILED');
  });

  it('classifies BgUtils error without connection keyword as PO_TOKEN_GENERATION_FAILED', () => {
    const r = classifyStderr('ERROR: BgUtils failed to produce a token', 1);
    assert.equal(r.errorCode, 'PO_TOKEN_GENERATION_FAILED');
  });

  it('classifies 403 Forbidden as HTTP_403', () => {
    const r = classifyStderr('ERROR: HTTP Error 403: Forbidden', 1);
    assert.equal(r.errorCode, 'HTTP_403');
  });

  it('classifies ffmpeg muxing errors as FFMPEG_FAILED', () => {
    const r = classifyStderr('ERROR: ffmpeg exited with code 1', 1);
    assert.equal(r.errorCode, 'FFMPEG_FAILED');
  });

  it('falls through to INTERNAL_ERROR for unrecognised output', () => {
    const r = classifyStderr('some completely unknown error message XYZ', 1);
    assert.equal(r.errorCode, 'INTERNAL_ERROR');
  });
});

// ── classifyStderr — ordering (must check private/age-restricted before bot) ─

describe('classifyStderr — ordering', () => {
  it('private video classified before bot-detection even with --cookies hint', () => {
    const r = classifyStderr('ERROR: This video is private. Use --cookies to authenticate', 1);
    assert.equal(r.errorCode, 'PRIVATE_VIDEO');
  });

  it('age-restricted classified before generic bot-detection', () => {
    const r = classifyStderr('ERROR: age-restricted. Sign in to confirm', 1);
    assert.equal(r.errorCode, 'AGE_RESTRICTED');
  });

  it('BOT_DETECTION classified before LOGIN_REQUIRED when both phrases present', () => {
    // "Sign in to confirm" appears before playability status check
    const r = classifyStderr("ERROR: Sign in to confirm you're not a bot. LOGIN_REQUIRED", 1);
    assert.equal(r.errorCode, 'BOT_DETECTION');
  });
});

// ── isPermanentError ─────────────────────────────────────────────────────────

describe('isPermanentError', () => {
  const permanentCodes = [...PERMANENT_ERROR_CODES];
  // Codes NOT in PERMANENT_ERROR_CODES — retriable infrastructure/transient failures.
  const transientCodes = [
    'NETWORK_ERROR', 'NETWORK_TIMEOUT',
    'PO_TOKEN_PROVIDER_UNAVAILABLE', 'PO_TOKEN_GENERATION_FAILED',
    'INTERNAL_ERROR', 'FFMPEG_FAILED', 'OUTPUT_VALIDATION_FAILED',
  ];

  for (const code of permanentCodes) {
    it(`returns true for ${code}`, () => assert.equal(isPermanentError(code), true));
  }

  for (const code of transientCodes) {
    it(`returns false for ${code}`, () => assert.equal(isPermanentError(code), false));
  }

  it('returns false for unknown codes', () => {
    assert.equal(isPermanentError('UNKNOWN_CODE'), false);
    assert.equal(isPermanentError(''), false);
  });
});

// ── isPermanentError — bot-blocking codes all permanent ──────────────────────

describe('isPermanentError — bot-blocking codes are permanent', () => {
  it('returns true for BOT_DETECTION',  () => assert.equal(isPermanentError('BOT_DETECTION'),  true));
  it('returns true for LOGIN_REQUIRED', () => assert.equal(isPermanentError('LOGIN_REQUIRED'), true));
  it('returns true for RATE_LIMITED',   () => assert.equal(isPermanentError('RATE_LIMITED'),   true));
  it('returns true for HTTP_403',       () => assert.equal(isPermanentError('HTTP_403'),       true));
});

// ── buildPotArgs — no authentication flags ───────────────────────────────────

describe('buildPotArgs — argument safety', () => {
  const savedUrl = process.env.PO_TOKEN_PROVIDER_URL;

  beforeEach(() => {
    process.env.PO_TOKEN_PROVIDER_URL = 'http://bgutil-pot-provider:4416';
  });

  afterEach(() => {
    if (savedUrl === undefined) {
      delete process.env.PO_TOKEN_PROVIDER_URL;
    } else {
      process.env.PO_TOKEN_PROVIDER_URL = savedUrl;
    }
  });

  it('contains the mweb,tv,web_safari player client list', () => {
    const args = buildPotArgs();
    const clientIdx = args.indexOf('youtube:player_client=mweb,tv,web_safari');
    assert.ok(clientIdx !== -1, 'player_client extractor arg must be present');
  });

  it('contains the bgutil HTTP base_url', () => {
    const args = buildPotArgs();
    const urlIdx = args.findIndex(a => a.includes('youtubepot-bgutilhttp:base_url='));
    assert.ok(urlIdx !== -1, 'bgutil base_url extractor arg must be present');
  });

  it('never contains --username', () => {
    const args = buildPotArgs();
    assert.ok(!args.includes('--username'), 'must not contain --username');
  });

  it('never contains --password', () => {
    const args = buildPotArgs();
    assert.ok(!args.includes('--password'), 'must not contain --password');
  });

  it('never contains oauth2', () => {
    const args = buildPotArgs();
    assert.ok(!args.some(a => a.toLowerCase().includes('oauth2')), 'must not contain oauth2');
  });

  it('returns empty array when PO_TOKEN_PROVIDER_URL is not set', () => {
    delete process.env.PO_TOKEN_PROVIDER_URL;
    assert.deepEqual(buildPotArgs(), []);
  });
});

// ── buildAuthArgs — no credentials by default ────────────────────────────────

describe('buildAuthArgs — argument safety', () => {
  it('returns empty array when no cookies path is given', () => {
    assert.deepEqual(buildAuthArgs(undefined), []);
    assert.deepEqual(buildAuthArgs(), []);
  });

  it('returns --cookies flag only when a path is explicitly provided', () => {
    const args = buildAuthArgs('/app/cookies.txt');
    assert.deepEqual(args, ['--cookies', '/app/cookies.txt']);
  });

  it('never contains --username or --password', () => {
    const args = buildAuthArgs('/app/cookies.txt');
    assert.ok(!args.includes('--username'), 'must not contain --username');
    assert.ok(!args.includes('--password'), 'must not contain --password');
  });

  it('never contains oauth2 regardless of env vars', () => {
    process.env.YTDLP_USE_OAUTH2 = 'true';
    try {
      const withCookies = buildAuthArgs('/app/cookies.txt');
      const withoutCookies = buildAuthArgs();
      const allArgs = [...withCookies, ...withoutCookies];
      assert.ok(!allArgs.some(a => a.toLowerCase().includes('oauth2')), 'must not contain oauth2');
    } finally {
      delete process.env.YTDLP_USE_OAUTH2;
    }
  });
});

// ── buildThrottleArgs ────────────────────────────────────────────────────────

describe('buildThrottleArgs', () => {
  const savedVal = process.env.YTDLP_SLEEP_REQUESTS;

  afterEach(() => {
    if (savedVal === undefined) {
      delete process.env.YTDLP_SLEEP_REQUESTS;
    } else {
      process.env.YTDLP_SLEEP_REQUESTS = savedVal;
    }
  });

  it('returns empty array when YTDLP_SLEEP_REQUESTS is not set', () => {
    delete process.env.YTDLP_SLEEP_REQUESTS;
    assert.deepEqual(buildThrottleArgs(), []);
  });

  it('returns --sleep-requests flag when YTDLP_SLEEP_REQUESTS is set', () => {
    process.env.YTDLP_SLEEP_REQUESTS = '1';
    assert.deepEqual(buildThrottleArgs(), ['--sleep-requests', '1']);
  });

  it('ignores non-positive values', () => {
    process.env.YTDLP_SLEEP_REQUESTS = '0';
    assert.deepEqual(buildThrottleArgs(), []);
    process.env.YTDLP_SLEEP_REQUESTS = '-1';
    assert.deepEqual(buildThrottleArgs(), []);
  });

  it('ignores non-numeric values', () => {
    process.env.YTDLP_SLEEP_REQUESTS = 'abc';
    assert.deepEqual(buildThrottleArgs(), []);
  });

  it('never contains --username or --password', () => {
    process.env.YTDLP_SLEEP_REQUESTS = '1';
    const args = buildThrottleArgs();
    assert.ok(!args.includes('--username'), 'must not contain --username');
    assert.ok(!args.includes('--password'), 'must not contain --password');
  });
});

// ── buildProxyArgs ───────────────────────────────────────────────────────────

describe('buildProxyArgs', () => {
  const savedProxy = process.env.YTDLP_PROXY;

  afterEach(() => {
    if (savedProxy === undefined) {
      delete process.env.YTDLP_PROXY;
    } else {
      process.env.YTDLP_PROXY = savedProxy;
    }
  });

  it('returns empty array when YTDLP_PROXY is not set and no arg given', () => {
    delete process.env.YTDLP_PROXY;
    assert.deepEqual(buildProxyArgs(), []);
    assert.deepEqual(buildProxyArgs(undefined), []);
  });

  it('returns --proxy flag when YTDLP_PROXY env is set (env fallback)', () => {
    process.env.YTDLP_PROXY = 'http://user:pass@proxy.example.com:8080';
    assert.deepEqual(buildProxyArgs(), ['--proxy', 'http://user:pass@proxy.example.com:8080']);
  });

  it('explicit proxy param overrides env', () => {
    process.env.YTDLP_PROXY = 'http://env-proxy.example.com:8080';
    assert.deepEqual(
      buildProxyArgs('http://explicit-proxy.example.com:9090'),
      ['--proxy', 'http://explicit-proxy.example.com:9090'],
    );
  });

  it('explicit proxy param works without env set', () => {
    delete process.env.YTDLP_PROXY;
    assert.deepEqual(
      buildProxyArgs('socks5://user:pass@proxy.example.com:1080'),
      ['--proxy', 'socks5://user:pass@proxy.example.com:1080'],
    );
  });

  it('works with socks5 URLs via env', () => {
    process.env.YTDLP_PROXY = 'socks5://user:pass@proxy.example.com:1080';
    assert.deepEqual(buildProxyArgs(), ['--proxy', 'socks5://user:pass@proxy.example.com:1080']);
  });

  it('never emits --username or --password flags', () => {
    process.env.YTDLP_PROXY = 'http://user:pass@proxy.example.com:8080';
    const args = buildProxyArgs();
    assert.ok(!args.includes('--username'), 'must not contain --username');
    assert.ok(!args.includes('--password'), 'must not contain --password');
  });

  it('never contains oauth2', () => {
    process.env.YTDLP_PROXY = 'http://user:pass@proxy.example.com:8080';
    const args = buildProxyArgs();
    assert.ok(!args.some(a => a.toLowerCase().includes('oauth2')), 'must not contain oauth2');
  });
});

/**
 * Unit tests for yt-dlp error classification and argument construction.
 * Run with: node --import tsx --test src/tests/download.test.ts
 *
 * These tests run without a live Redis or yt-dlp binary — they exercise
 * only pure classification and configuration logic.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { classifyStderr, isPermanentError, PERMANENT_ERROR_CODES } from '../download/download-mp3';

// ── classifyStderr ───────────────────────────────────────────────────────────

describe('classifyStderr — permanent content restrictions', () => {
  it('classifies private videos', () => {
    const r = classifyStderr('ERROR: [youtube] abc: This video is private', 1);
    assert.equal(r.errorCode, 'VIDEO_PRIVATE');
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

describe('classifyStderr — transient / retriable failures', () => {
  it('classifies bot detection (Sign in to confirm)', () => {
    const r = classifyStderr("ERROR: Sign in to confirm you're not a bot", 1);
    assert.equal(r.errorCode, 'BOT_DETECTION');
  });

  it('classifies bot detection (Use --cookies prompt)', () => {
    const r = classifyStderr('ERROR: Use --cookies to authenticate', 1);
    assert.equal(r.errorCode, 'BOT_DETECTION');
  });

  it('classifies LOGIN_REQUIRED from mweb player as BOT_DETECTION (not auth)', () => {
    // LOGIN_REQUIRED on a public video = GVS PO Token binding experiment, not real auth
    const r = classifyStderr('[youtube] abc: mweb player response playability status: LOGIN_REQUIRED', 1);
    assert.equal(r.errorCode, 'BOT_DETECTION');
  });

  it('classifies rate limiting (429)', () => {
    const r = classifyStderr('ERROR: HTTP Error 429: Too Many Requests', 1);
    assert.equal(r.errorCode, 'RATE_LIMITED');
  });

  it('classifies rate limiting (Too Many Requests text)', () => {
    const r = classifyStderr('ERROR: Too Many Requests', 1);
    assert.equal(r.errorCode, 'RATE_LIMITED');
  });

  it('classifies network errors', () => {
    const r = classifyStderr('ERROR: Unable to connect to YouTube', 1);
    assert.equal(r.errorCode, 'NETWORK_ERROR');
  });

  it('classifies connection refused', () => {
    const r = classifyStderr('ERROR: Connection refused', 1);
    assert.equal(r.errorCode, 'NETWORK_ERROR');
  });
});

describe('classifyStderr — infrastructure failures', () => {
  it('classifies PO token provider errors', () => {
    const r = classifyStderr('ERROR: pot-provider returned an error', 1);
    assert.equal(r.errorCode, 'PO_TOKEN_FAILURE');
  });

  it('classifies 403 Forbidden', () => {
    const r = classifyStderr('ERROR: HTTP Error 403: Forbidden', 1);
    assert.equal(r.errorCode, 'HTTP_403');
  });

  it('classifies ffmpeg muxing errors', () => {
    const r = classifyStderr('ERROR: ffmpeg exited with code 1', 1);
    assert.equal(r.errorCode, 'FFMPEG_ERROR');
  });

  it('falls through to EXTRACTION_FAILED for unrecognised output', () => {
    const r = classifyStderr('some completely unknown error message XYZ', 1);
    assert.equal(r.errorCode, 'EXTRACTION_FAILED');
  });
});

describe('classifyStderr — ordering (private/age-restricted before bot-detection)', () => {
  it('private video is classified as VIDEO_PRIVATE even if stderr also contains "Use --cookies"', () => {
    const r = classifyStderr('ERROR: This video is private. Use --cookies to authenticate', 1);
    assert.equal(r.errorCode, 'VIDEO_PRIVATE');
  });

  it('age-restricted classified before generic bot-detection', () => {
    const r = classifyStderr('ERROR: age-restricted. Sign in to confirm', 1);
    assert.equal(r.errorCode, 'AGE_RESTRICTED');
  });
});

// ── isPermanentError ─────────────────────────────────────────────────────────

describe('isPermanentError', () => {
  const permanentCodes = [...PERMANENT_ERROR_CODES];
  const transientCodes = ['BOT_DETECTION', 'RATE_LIMITED', 'NETWORK_ERROR', 'PO_TOKEN_FAILURE', 'EXTRACTION_FAILED', 'FFMPEG_ERROR'];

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

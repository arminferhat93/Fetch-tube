/**
 * Security unit tests for all user-input validation paths.
 * Run with: node --import tsx --test src/tests/security.test.ts
 *
 * These tests run without a live Redis or yt-dlp binary — they exercise
 * only pure validation and URL-handling logic.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  isValidVideoId,
  isValidPlaylistId,
  isAllowedYouTubeUrl,
  validateCreateDownload,
  MAX_IDS,
} from '../lib/validate';

import { toUrl } from '../download/download-mp3';

// ── isValidVideoId ───────────────────────────────────────────────────────────

describe('isValidVideoId', () => {
  const valid = ['dQw4w9WgXcQ', 'BaW_jenozKc', '_9I6MbwT9yI', 'aaaaaaaaaaa'];

  it('accepts valid 11-char IDs', () => {
    for (const id of valid) assert.equal(isValidVideoId(id), true, `should accept: ${id}`);
  });

  it('rejects IDs that are too short', () => {
    assert.equal(isValidVideoId('short'), false);
    assert.equal(isValidVideoId(''), false);
  });

  it('rejects IDs that are too long', () => {
    assert.equal(isValidVideoId('dQw4w9WgXcQX'), false);
  });

  it('rejects IDs with special characters', () => {
    assert.equal(isValidVideoId('dQw4w9WgX!Q'), false);  // exclamation
    assert.equal(isValidVideoId('dQw4w9WgX Q'), false);  // space
    assert.equal(isValidVideoId('dQw4w9WgX\nQ'), false); // newline
    assert.equal(isValidVideoId('../../../etc'), false);  // path traversal attempt
  });
});

// ── isValidPlaylistId ────────────────────────────────────────────────────────

describe('isValidPlaylistId', () => {
  it('accepts PL playlists', () => {
    assert.equal(isValidPlaylistId('PLrAXtmErZgOeciFP3CBCIEElLMCSBwed'), true);
    assert.equal(isValidPlaylistId('PLabcdefghijklmnop'), true);
  });

  it('accepts FL, UU, LL playlists', () => {
    assert.equal(isValidPlaylistId('FLabcdefghijklmnop'), true);
    assert.equal(isValidPlaylistId('UUabcdefghijklmnop'), true);
    assert.equal(isValidPlaylistId('LLabcdefghijklmnop'), true);
  });

  it('rejects YouTube auto-generated Mixes (RD, OL, TL)', () => {
    assert.equal(isValidPlaylistId('RDdQw4w9WgXcQsomemore'), false);
    assert.equal(isValidPlaylistId('OLak4dSMyktwO'), false);
    assert.equal(isValidPlaylistId('TLabcdefghijklmnop'), false);
  });

  it('rejects too-short playlist IDs', () => {
    assert.equal(isValidPlaylistId('PLshort'), false);     // only 7 chars after PL = too short
    assert.equal(isValidPlaylistId('PL'), false);
  });

  it('rejects empty string', () => {
    assert.equal(isValidPlaylistId(''), false);
  });

  it('rejects IDs with special characters', () => {
    assert.equal(isValidPlaylistId('PLabcdefghij!mnop'), false);
    assert.equal(isValidPlaylistId('PLabcdefghij mnop'), false);
  });
});

// ── isAllowedYouTubeUrl ──────────────────────────────────────────────────────

describe('isAllowedYouTubeUrl (SSRF prevention)', () => {
  const allowed = [
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://youtube.com/watch?v=dQw4w9WgXcQ',
    'https://youtu.be/dQw4w9WgXcQ',
    'https://m.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://music.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://www.youtube.com/playlist?list=PLrAXtmErZgOeciFP3CBCIEElLMCSBwed',
    'https://youtube.com/shorts/dQw4w9WgXcQ',
  ];

  for (const url of allowed) {
    it(`allows: ${url}`, () => assert.equal(isAllowedYouTubeUrl(url), true));
  }

  const blocked = [
    // HTTP not allowed
    'http://www.youtube.com/watch?v=dQw4w9WgXcQ',
    // Non-YouTube hosts
    'https://evil.com/youtube.com',
    'https://youtube.com.evil.com/watch?v=dQw4w9WgXcQ',
    'https://google.com',
    // Internal addresses — SSRF targets
    'https://169.254.169.254/latest/meta-data/',
    'https://localhost/secret',
    'https://127.0.0.1:6379/',
    'https://192.168.1.1/admin',
    'https://10.0.0.1/',
    'https://[::1]/secret',
    // Credentials in URL
    'https://user:pass@youtube.com/watch?v=dQw4w9WgXcQ',
    // Non-HTTP schemes
    'ftp://youtube.com/watch?v=dQw4w9WgXcQ',
    'file:///etc/passwd',
    'javascript:alert(1)',
    // Not a URL at all
    'not-a-url',
    '',
  ];

  for (const url of blocked) {
    it(`blocks: ${url || '(empty)'}`, () => assert.equal(isAllowedYouTubeUrl(url), false));
  }
});

// ── toUrl ────────────────────────────────────────────────────────────────────

describe('toUrl (SSRF defense-in-depth)', () => {
  it('converts a bare video ID to a YouTube URL', () => {
    assert.equal(toUrl('dQw4w9WgXcQ'), 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  });

  it('passes through a valid YouTube HTTPS URL unchanged', () => {
    const url = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
    assert.equal(toUrl(url), url);
  });

  it('returns null for a non-YouTube URL (SSRF block)', () => {
    assert.equal(toUrl('https://169.254.169.254/latest/meta-data/'), null);
    assert.equal(toUrl('https://evil.com/steal'), null);
    assert.equal(toUrl('https://localhost/admin'), null);
    assert.equal(toUrl('http://youtube.com/watch?v=dQw4w9WgXcQ'), null); // HTTP blocked
  });

  it('returns null for invalid video IDs', () => {
    assert.equal(toUrl('short'), null);
    assert.equal(toUrl('../etc/passwd'), null);
    assert.equal(toUrl(''), null);
    assert.equal(toUrl('  '), null);
  });

  it('trims whitespace before processing', () => {
    assert.equal(toUrl('  dQw4w9WgXcQ  '), 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  });
});

// ── validateCreateDownload ───────────────────────────────────────────────────

describe('validateCreateDownload', () => {
  it('accepts a valid single video ID', () => {
    assert.equal(validateCreateDownload({ ids: ['dQw4w9WgXcQ'], mode: 'audio' }), null);
  });

  it('accepts a valid playlist ID', () => {
    assert.equal(validateCreateDownload({ playlist: 'PLrAXtmErZgOeciFP3CBCIEElLMCSBwed', mode: 'audio' }), null);
  });

  it('accepts valid bitrate and quality', () => {
    assert.equal(validateCreateDownload({ ids: ['dQw4w9WgXcQ'], mode: 'audio', bitrate: 320 }), null);
    assert.equal(validateCreateDownload({ ids: ['dQw4w9WgXcQ'], mode: 'video', quality: 1080 }), null);
  });

  it('rejects empty request', () => {
    assert.notEqual(validateCreateDownload({}), null);
  });

  it('rejects empty ids array', () => {
    assert.notEqual(validateCreateDownload({ ids: [] }), null);
  });

  it('rejects invalid mode', () => {
    assert.notEqual(validateCreateDownload({ ids: ['dQw4w9WgXcQ'], mode: 'exec' }), null);
    assert.notEqual(validateCreateDownload({ ids: ['dQw4w9WgXcQ'], mode: 'delete' }), null);
  });

  it('rejects an invalid video ID in ids array', () => {
    assert.notEqual(validateCreateDownload({ ids: ['toolong12chars'] }), null); // 14 chars
    assert.notEqual(validateCreateDownload({ ids: ['../etc/pass'] }), null);    // has /
    assert.notEqual(validateCreateDownload({ ids: ['  '] }), null);             // whitespace only
    assert.notEqual(validateCreateDownload({ ids: ['invalid!id!'] }), null);    // has !
  });

  it('rejects ids array exceeding MAX_IDS', () => {
    const ids = Array.from({ length: MAX_IDS + 1 }, () => 'dQw4w9WgXcQ');
    assert.notEqual(validateCreateDownload({ ids }), null);
  });

  it('rejects non-string entries in ids', () => {
    assert.notEqual(validateCreateDownload({ ids: [123 as unknown as string] }), null);
  });

  it('rejects an invalid playlist ID', () => {
    assert.notEqual(validateCreateDownload({ playlist: 'RDdQw4w9WgXcQ' }), null); // mix
    assert.notEqual(validateCreateDownload({ playlist: 'short' }), null);
    assert.notEqual(validateCreateDownload({ playlist: 'PLshort' }), null);
  });

  it('rejects unsupported bitrate', () => {
    assert.notEqual(validateCreateDownload({ ids: ['dQw4w9WgXcQ'], bitrate: 999 }), null);
    assert.notEqual(validateCreateDownload({ ids: ['dQw4w9WgXcQ'], bitrate: -1 }), null);
    assert.notEqual(validateCreateDownload({ ids: ['dQw4w9WgXcQ'], bitrate: 0 }), null);
  });

  it('rejects unsupported quality', () => {
    assert.notEqual(validateCreateDownload({ ids: ['dQw4w9WgXcQ'], quality: 480 }), null);
    assert.notEqual(validateCreateDownload({ ids: ['dQw4w9WgXcQ'], quality: 99999 }), null);
    assert.notEqual(validateCreateDownload({ ids: ['dQw4w9WgXcQ'], quality: -1 }), null);
  });

  it('rejects non-numeric bitrate', () => {
    assert.notEqual(validateCreateDownload({ ids: ['dQw4w9WgXcQ'], bitrate: '320' as unknown as number }), null);
  });

  it('rejects non-numeric quality', () => {
    assert.notEqual(validateCreateDownload({ ids: ['dQw4w9WgXcQ'], quality: '1080' as unknown as number }), null);
  });
});

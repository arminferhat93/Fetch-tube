import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { PassThrough } from 'stream';
import type { Readable } from 'stream';
import type { DownloadOptions } from '../types/index';
import { isValidVideoId, isValidPlaylistId, isAllowedYouTubeUrl } from '../lib/validate';

// ── Error classification ──────────────────────────────────────────────────────

// Error codes that signal a permanent condition.
// Jobs with these codes must NOT be retried — retrying wastes resources and
// won't change the outcome. DownloadWorker throws UnrecoverableError for these.
export const PERMANENT_ERROR_CODES = new Set([
  'PRIVATE_VIDEO',
  'AGE_RESTRICTED',
  'MEMBERSHIP_REQUIRED',
  'VIDEO_UNAVAILABLE',
  'GEO_RESTRICTED',
  'INVALID_INPUT',
  // Bot-challenge and IP-block codes — retrying immediately makes the block worse.
  // User can resubmit after the circuit-breaker TTL expires.
  'BOT_DETECTION',
  'LOGIN_REQUIRED',
  'RATE_LIMITED',
  'HTTP_403',
]);

export function isPermanentError(errorCode: string): boolean {
  return PERMANENT_ERROR_CODES.has(errorCode);
}

export function classifyStderr(stderr: string, exitCode: number): { errorCode: string; message: string } {
  // ── Permanent content restrictions ───────────────────────────────────────────
  // These are platform access decisions that will not change on retry.

  if (/This video is private/i.test(stderr)) {
    return { errorCode: 'PRIVATE_VIDEO', message: 'This video is private and cannot be downloaded.' };
  }

  if (/age.?restrict/i.test(stderr)) {
    return { errorCode: 'AGE_RESTRICTED', message: 'This video is age-restricted and cannot be downloaded.' };
  }

  if (/members.?only|membership.?required/i.test(stderr)) {
    return { errorCode: 'MEMBERSHIP_REQUIRED', message: 'This video requires a YouTube channel membership.' };
  }

  if (/not available in your country|geo.?block|geo.?restrict|not available.*(?:country|location|region)|blocked.*(?:country|region)/i.test(stderr)) {
    return { errorCode: 'GEO_RESTRICTED', message: 'This video is not available in this region.' };
  }

  // Post-live streams and genuinely removed/unavailable videos.
  if (/live stream recording is not available|Livestream has ended and is being processed|Post.?Live Manifestless/i.test(stderr)) {
    return { errorCode: 'VIDEO_UNAVAILABLE', message: 'This live stream recording is not yet available. YouTube may still be processing it.' };
  }

  if (/Video unavailable|This video (?:is not available|is unavailable|has been removed|was removed)|UNPLAYABLE/i.test(stderr)) {
    return { errorCode: 'VIDEO_UNAVAILABLE', message: 'This video is unavailable or has been removed.' };
  }

  // ── Bot-challenge and authentication errors ───────────────────────────────────
  // "Sign in to confirm" / "Use --cookies" = YouTube actively challenging the IP.
  // These phrases confirm bot detection before any player-specific code is checked.
  if (/Sign in to confirm you.re not a bot|Use --cookies|The page needs to be reloaded/i.test(stderr)) {
    return { errorCode: 'BOT_DETECTION', message: 'YouTube is temporarily refusing anonymous requests from our download service. Please try again later.' };
  }

  // "Requested format is not available" on a valid video almost always means YouTube
  // is serving a restricted/empty format list to a blocked datacenter IP. With -x
  // (extract audio) there is always at least one audio stream on a real video, so
  // this only occurs when the IP is soft-blocked — treat it as bot detection.
  if (/Requested format is not available/i.test(stderr)) {
    return { errorCode: 'BOT_DETECTION', message: 'YouTube is temporarily refusing anonymous requests from our download service. Please try again later.' };
  }

  // LOGIN_REQUIRED from the mweb player is the GVS PO Token binding experiment:
  // YouTube is requiring a bound PO Token for this IP. It is NOT a genuine auth wall
  // (which would have been caught above by private/age/membership patterns).
  // Distinct from BOT_DETECTION so operators can diagnose PO token provider issues.
  if (/playability status:\s*LOGIN_REQUIRED/i.test(stderr)) {
    return { errorCode: 'LOGIN_REQUIRED', message: 'YouTube is requiring PO Token authentication that our service could not provide. Please try again later.' };
  }

  // Any other LOGIN_REQUIRED text that doesn't match the player-status pattern.
  if (/LOGIN_REQUIRED/i.test(stderr)) {
    return { errorCode: 'LOGIN_REQUIRED', message: 'YouTube is requiring authentication that our service could not provide. Please try again later.' };
  }

  if (/HTTP Error 429|Too Many Requests|rate.?limit/i.test(stderr)) {
    return { errorCode: 'RATE_LIMITED', message: 'YouTube rate limit exceeded. Please try again in a few minutes.' };
  }

  // ── Network errors ────────────────────────────────────────────────────────────

  // ── Infrastructure failures ───────────────────────────────────────────────────
  // Check PO token errors BEFORE generic network errors because PO token connection
  // failures would otherwise match the NETWORK_ERROR pattern.

  // Provider unreachable = bgutil HTTP service is down or not reachable.
  // Distinguished from token generation failure so operators can diagnose the right component.
  if (/pot.?provider|po.?token|BgUtils/i.test(stderr)) {
    if (/connect|refused|unavailable|timeout|not reachable|failed to reach/i.test(stderr)) {
      return { errorCode: 'PO_TOKEN_PROVIDER_UNAVAILABLE', message: 'The PO token provider service is unreachable. Please try again shortly.' };
    }
    return { errorCode: 'PO_TOKEN_GENERATION_FAILED', message: 'PO token generation failed. Please try again shortly.' };
  }

  if (/timed? ?out|ReadTimeout|ConnectTimeout/i.test(stderr)) {
    return { errorCode: 'NETWORK_TIMEOUT', message: 'Connection to YouTube timed out. Please try again.' };
  }

  if (/Unable to connect|Connection refused|Network(?:Error| is unreachable)|URLError|socket/i.test(stderr)) {
    return { errorCode: 'NETWORK_ERROR', message: 'Network error while connecting to YouTube. Please try again.' };
  }

  if (/HTTP Error 403|403.?Forbidden/i.test(stderr)) {
    return { errorCode: 'HTTP_403', message: 'YouTube returned 403 Forbidden. The server IP may be temporarily blocked.' };
  }

  if (/ffmpeg|FFmpeg|Error merging|muxing/i.test(stderr) && exitCode !== 0) {
    return { errorCode: 'FFMPEG_FAILED', message: 'Audio/video processing failed. Please try again.' };
  }

  return { errorCode: 'INTERNAL_ERROR', message: `Could not extract this video (exit ${exitCode}).` };
}

export function ytdlpError(stderr: string, exitCode: number): Error {
  const { errorCode, message } = classifyStderr(stderr, exitCode);
  process.stderr.write(`[yt-dlp:${errorCode}] ${stderr.slice(-800).trim()}\n`);
  return new Error(`[${errorCode}] ${message}`);
}

// ── Output validation ─────────────────────────────────────────────────────────

// Verifies that a downloaded file is a real, non-empty media file.
// Runs ffprobe to confirm a valid media container with a readable duration.
// Throws [OUTPUT_VALIDATION_FAILED] if the file is missing, empty, or invalid.
export function validateOutputFile(filePath: string): Promise<void> {
  const stat = fs.statSync(filePath, { throwIfNoEntry: false });
  if (!stat || stat.size === 0) {
    return Promise.reject(new Error('[OUTPUT_VALIDATION_FAILED] Output file is missing or empty after download.'));
  }
  return new Promise((resolve, reject) => {
    const p = spawn('ffprobe', [
      '-v', 'error',
      '-show_entries', 'format=duration',
      '-of', 'default=noprint_wrappers=1:nokey=1',
      filePath,
    ]);
    let errBuf = '';
    p.stderr.on('data', (c: Buffer) => { errBuf += c.toString(); });
    p.on('error', (e) => reject(new Error(`[OUTPUT_VALIDATION_FAILED] ffprobe not available: ${e.message}`)));
    p.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`[OUTPUT_VALIDATION_FAILED] ffprobe rejected output file: ${errBuf.slice(0, 200).trim()}`));
      } else {
        resolve();
      }
    });
  });
}

// ── Types ─────────────────────────────────────────────────────────────────────

export type ProgressCallback = (pct: number) => void;

// ── Helpers ───────────────────────────────────────────────────────────────────

// Converts a bare video ID to a YouTube URL.
// Rejects non-YouTube URLs to prevent SSRF via yt-dlp.
// At the API layer, only bare 11-char video IDs are accepted, so the URL
// branch here is defense-in-depth for internal callers.
export function toUrl(idOrUrl: string): string | null {
  const trimmed = idOrUrl.trim();
  if (!trimmed) return null;
  if (trimmed.includes('://')) {
    return isAllowedYouTubeUrl(trimmed) ? trimmed : null;
  }
  if (isValidVideoId(trimmed)) {
    return `https://www.youtube.com/watch?v=${trimmed}`;
  }
  return null;
}

export async function checkBinaries(): Promise<void> {
  const [hasYtDlp, hasFfmpeg] = await Promise.all([
    checkBinary('yt-dlp'),
    checkBinary('ffmpeg', '-version'),
  ]);
  if (!hasYtDlp) throw new Error('yt-dlp not found. Install: brew install yt-dlp');
  if (!hasFfmpeg) throw new Error('ffmpeg not found. Install: brew install ffmpeg');
}

function checkBinary(bin: string, versionFlag = '--version'): Promise<boolean> {
  return new Promise((resolve) => {
    const p = spawn(bin, [versionFlag]);
    p.on('error', () => resolve(false));
    p.on('close', (code) => resolve(code === 0));
  });
}

// PO token provider args — only added when PO_TOKEN_PROVIDER_URL is configured.
//
// Player client selection strategy (per ytdlp.org/faq/#po-token-guide):
//   mweb       — primary bgutil client; generates GVS PO tokens for datacenter IPs.
//   tv         — TV client; different bot-detection path from web clients.
//   web_safari — web client with Safari UA; good fallback, low suspicion.
//
// When YouTube runs the GVS PO Token binding experiment, yt-dlp advances to the
// next client automatically. All three are supported by the bgutil HTTP provider.
//
// Exported for unit tests.
export function buildPotArgs(): string[] {
  const potUrl = process.env.PO_TOKEN_PROVIDER_URL;
  if (!potUrl) return [];
  return [
    '--extractor-args', 'youtube:player_client=mweb,tv,web_safari',
    '--extractor-args', `youtubepot-bgutilhttp:base_url=${potUrl}`,
  ];
}

// Throttle args — adds a delay between HTTP requests within a single extraction.
// Reduces the per-job request rate against YouTube servers.
// Set YTDLP_SLEEP_REQUESTS=1 (seconds) in production to lower bot-detection risk.
// Exported for unit tests.
export function buildThrottleArgs(): string[] {
  const val = parseFloat(process.env.YTDLP_SLEEP_REQUESTS ?? '');
  if (!Number.isFinite(val) || val <= 0) return [];
  return ['--sleep-requests', String(val)];
}

// Cookie file args — only used when a valid, non-empty cookies file path is set.
// Public videos work without cookies via bgutil PO tokens. Only set COOKIES_FILE
// for private/age-restricted/membership content that genuinely requires account access.
// Exported for unit tests.
export function buildAuthArgs(cookies?: string): string[] {
  if (cookies) return ['--cookies', cookies];
  return [];
}

// Proxy args — routes all yt-dlp HTTP requests through the given proxy when set.
// Explicit proxy param takes precedence; falls back to YTDLP_PROXY env var.
// Use a residential proxy when the VPS IP is on YouTube's datacenter blocklist.
// Format: http://user:password@host:port  or  socks5://user:password@host:port
// Credentials are passed at the yt-dlp subprocess level only — not logged.
// Exported for unit tests.
export function buildProxyArgs(proxy?: string): string[] {
  const p = proxy ?? process.env.YTDLP_PROXY;
  if (!p) return [];
  return ['--proxy', p];
}

function buildFormatArgs(opts: DownloadOptions): string[] {
  const pot     = buildPotArgs();
  const throttle = buildThrottleArgs();
  const proxy   = buildProxyArgs(opts.proxy);
  if (opts.mode === 'video') {
    const quality = opts.quality ?? 1080;
    return [
      ...pot, ...throttle, ...proxy,
      '-f', `bestvideo[height<=${quality}][ext=mp4]+bestaudio[ext=m4a]/best[height<=${quality}]`,
      '--merge-output-format', 'mp4',
    ];
  }
  const bitrate = opts.bitrate ?? 192;
  return [...pot, ...throttle, ...proxy, '-x', '--audio-format', 'mp3', '--audio-quality', `${bitrate}K`];
}

// Attaches a stderr listener that parses yt-dlp's "[download] X%" progress lines.
function watchProgress(stderr: NodeJS.ReadableStream, onProgress: ProgressCallback): void {
  stderr.on('data', (chunk: Buffer) => {
    const text = chunk.toString();
    const matches = [...text.matchAll(/\[download\]\s+([\d.]+)%/g)];
    if (matches.length > 0) {
      const pct = Math.round(parseFloat(matches[matches.length - 1][1]));
      onProgress(pct);
    }
  });
}

// ── Public API ────────────────────────────────────────────────────────────────

export function getVideoFilename(url: string, opts: DownloadOptions): Promise<string> {
  const ext = opts.mode === 'audio' ? 'mp3' : 'mp4';
  const args = [url, ...buildPotArgs(), ...buildThrottleArgs(), ...buildProxyArgs(opts.proxy), '--print', `%(title)s.${ext}`, '--no-download', '--no-warnings'];
  args.push(...buildAuthArgs(opts.cookies));
  return new Promise((resolve, reject) => {
    const p = spawn('yt-dlp', args);
    let out = '';
    let err = '';
    p.stdout.on('data', (chunk: Buffer) => { out += chunk.toString(); });
    p.stderr.on('data', (chunk: Buffer) => { err += chunk.toString(); });
    p.on('error', reject);
    p.on('close', (code) => {
      if (code !== 0) { reject(ytdlpError(err, code ?? 1)); return; }
      resolve(out.trim() || `video.${ext}`);
    });
  });
}

// Audio-only: pipes yt-dlp stdout directly — no temp file written.
export function createAudioStream(url: string, opts: DownloadOptions, onProgress?: ProgressCallback): Readable {
  const args = [url, ...buildFormatArgs(opts), '-o', '-', '--no-playlist', '--no-warnings'];
  args.push(...buildAuthArgs(opts.cookies));
  const proc = spawn('yt-dlp', args);
  if (onProgress) {
    watchProgress(proc.stderr, onProgress);
  } else {
    proc.stderr.pipe(process.stderr);
  }
  return proc.stdout;
}

// Writes to a temp file (needed for muxing or reliable error detection).
// Validates the output with ffprobe before returning the stream.
// The returned stream deletes the temp file on close.
export function downloadToTemp(url: string, opts: DownloadOptions, tmpDir: string, onProgress?: ProgressCallback): Promise<Readable> {
  const ext = opts.mode === 'audio' ? 'mp3' : 'mp4';
  const tmpPath = path.join(tmpDir, `tmp-${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`);
  const args = [url, ...buildFormatArgs(opts), '-o', tmpPath, '--no-playlist'];
  args.push(...buildAuthArgs(opts.cookies));

  return new Promise((resolve, reject) => {
    let stderrBuf = '';
    const proc = spawn('yt-dlp', args);
    proc.stderr.on('data', (chunk: Buffer) => { stderrBuf += chunk.toString(); });
    if (onProgress) watchProgress(proc.stderr, onProgress);
    proc.on('error', reject);
    proc.on('close', (code) => {
      if (code !== 0) {
        fs.rm(tmpPath, { force: true }, () => {});
        reject(ytdlpError(stderrBuf, code ?? 1));
        return;
      }
      validateOutputFile(tmpPath).then(() => {
        const fileStream = fs.createReadStream(tmpPath);
        fileStream.on('close', () => fs.rm(tmpPath, { force: true }, () => {}));
        resolve(fileStream);
      }).catch((err: Error) => {
        fs.rm(tmpPath, { force: true }, () => {});
        reject(err);
      });
    });
  });
}

// Writes to a persistent path — file is kept after streaming.
// Validates the output with ffprobe before returning the stream.
export function downloadToFile(url: string, opts: DownloadOptions, outPath: string, onProgress?: ProgressCallback): Promise<Readable> {
  const args = [url, ...buildFormatArgs(opts), '-o', outPath, '--no-playlist'];
  args.push(...buildAuthArgs(opts.cookies));

  return new Promise((resolve, reject) => {
    let stderrBuf = '';
    const proc = spawn('yt-dlp', args);
    proc.stderr.on('data', (chunk: Buffer) => { stderrBuf += chunk.toString(); });
    if (onProgress) watchProgress(proc.stderr, onProgress);
    proc.on('error', reject);
    proc.on('close', (code) => {
      if (code !== 0) {
        reject(ytdlpError(stderrBuf, code ?? 1));
        return;
      }
      validateOutputFile(outPath).then(() => {
        resolve(fs.createReadStream(outPath));
      }).catch((err: Error) => {
        fs.rm(outPath, { force: true }, () => {});
        reject(err);
      });
    });
  });
}

export function getPlaylistIds(playlistId: string, cookies?: string, proxy?: string): Promise<string[]> {
  if (!isValidPlaylistId(playlistId)) {
    return Promise.reject(new Error('[INVALID_INPUT] Invalid playlist ID'));
  }
  const args = [
    `https://www.youtube.com/playlist?list=${playlistId}`,
    ...buildPotArgs(), ...buildThrottleArgs(), ...buildProxyArgs(proxy), '--flat-playlist', '--print', 'id', '--no-warnings',
  ];
  args.push(...buildAuthArgs(cookies));
  return new Promise((resolve, reject) => {
    const p = spawn('yt-dlp', args);
    let out = '';
    let err = '';
    p.stdout.on('data', (chunk: Buffer) => { out += chunk.toString(); });
    p.stderr.on('data', (chunk: Buffer) => { err += chunk.toString(); });
    p.on('error', reject);
    p.on('close', (code) => {
      if (code !== 0) { reject(ytdlpError(err, code ?? 1)); return; }
      resolve(out.split('\n').map(l => l.trim()).filter(Boolean));
    });
  });
}

export function getPlaylistTitle(playlistId: string, cookies?: string, proxy?: string): Promise<string | null> {
  if (!isValidPlaylistId(playlistId)) return Promise.resolve(null);
  const args = [
    `https://www.youtube.com/playlist?list=${playlistId}`,
    ...buildPotArgs(), ...buildThrottleArgs(), ...buildProxyArgs(proxy), '--print', 'playlist_title',
    '--playlist-items', '1',
    '--no-warnings',
  ];
  args.push(...buildAuthArgs(cookies));
  return new Promise((resolve) => {
    const p = spawn('yt-dlp', args);
    let out = '';
    let err = '';
    p.stdout.on('data', (chunk: Buffer) => { out += chunk.toString(); });
    p.stderr.on('data', (chunk: Buffer) => { err += chunk.toString(); });
    p.on('error', () => resolve(null));
    p.on('close', (code) => {
      if (code !== 0 && err.trim()) process.stderr.write(`[getPlaylistTitle] ${err.trim()}\n`);
      const title = out.trim();
      resolve(code === 0 && title ? title : null);
    });
  });
}

// Wraps a stream so that source errors gracefully end the PassThrough
// instead of crashing the archiver pipeline.
export function safeStream(raw: Readable, onError: (err: Error) => void): PassThrough {
  const pass = new PassThrough();
  raw.on('error', (err: Error) => {
    onError(err);
    raw.unpipe(pass);
    pass.end();
  });
  raw.pipe(pass);
  return pass;
}

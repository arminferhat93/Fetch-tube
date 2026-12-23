import { chromium } from 'playwright-core';
import fs from 'fs';
import { logger } from '../lib/logger';
import { sendMail } from '../lib/mailer';

const log = logger.child({ component: 'healthcheck' });

function resolveChromium(): string {
  if (process.env.CHROMIUM_PATH) return process.env.CHROMIUM_PATH;
  // Docker / Linux
  if (fs.existsSync('/usr/bin/chromium-browser')) return '/usr/bin/chromium-browser';
  if (fs.existsSync('/usr/bin/chromium'))          return '/usr/bin/chromium';
  // macOS
  const mac = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  if (fs.existsSync(mac)) return mac;
  return '/usr/bin/chromium-browser'; // fallback — will produce a clear error at launch
}
const CHROMIUM_EXEC  = resolveChromium();
const SITE_URL       = process.env.HEALTH_CHECK_SITE_URL ?? 'https://fetch-tube.com';
// API_BASE defaults to SITE_URL so polling goes to the same host the browser used.
// In Docker, override to http://localhost:4000 to avoid the nginx round-trip.
const API_BASE       = process.env.HEALTH_CHECK_API_BASE ?? SITE_URL;
const ALERT_TO       = process.env.ALERT_EMAIL ?? '';
const INTERVAL_MS = Number(process.env.HEALTH_CHECK_INTERVAL_MS ?? 3 * 60 * 60 * 1000);

const TEST_VIDEOS = [
  'https://www.youtube.com/watch?v=nzqENQHcCzc',
  'https://youtu.be/CYUq4kFB2mo?si=eFplde0OsprEagJN',
];

function pickTestVideo(): string {
  return TEST_VIDEOS[Math.floor(Math.random() * TEST_VIDEOS.length)];
}

interface Step {
  name: string;
  ok: boolean;
  detail?: string;
}

interface Report {
  ok: boolean;
  durationMs: number;
  timestamp: string;
  steps: Step[];
}

async function pollStatus(jobId: string, apiOrigin = API_BASE, timeoutMs = 5 * 60_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const res = await fetch(`${apiOrigin}/api/downloads/${jobId}/status`);
    if (!res.ok) throw new Error(`status API returned HTTP ${res.status} for job ${jobId} (${apiOrigin})`);
    const body = await res.json() as { status: string; error?: string };
    if (body.status === 'completed') return;
    if (body.status === 'failed') throw new Error(body.error ?? 'job failed with no error message');
    await new Promise<void>((r) => setTimeout(r, 3_000));
  }
  throw new Error('job did not complete within 5 minutes');
}

export async function runHealthCheck(): Promise<Report> {
  const start        = Date.now();
  const timestamp    = new Date().toLocaleString('sv-SE', { timeZone: 'Europe/Sarajevo' });
  const steps: Step[]    = [];
  const testVideoUrl = pickTestVideo();
  let downloadPath: string | undefined;

  const pass = (name: string, detail?: string) => {
    steps.push({ name, ok: true, detail });
    log.info({ step: name, detail }, `healthcheck: ${name} OK`);
  };

  const fail = (name: string, detail: string): never => {
    steps.push({ name, ok: false, detail });
    log.error({ step: name, detail }, `healthcheck: ${name} FAILED`);
    throw new Error(`[${name}] ${detail}`);
  };

  let browser;

  try {
    // ── 1. Launch browser ────────────────────────────────────────────────────
    try {
      browser = await chromium.launch({
        executablePath: CHROMIUM_EXEC,
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-blink-features=AutomationControlled',
          '--window-size=1280,800',
        ],
      });
      pass('launch_browser', CHROMIUM_EXEC);
    } catch (e) { fail('launch_browser', (e as Error).message); }

    const context = await browser!.newContext({
      acceptDownloads: true,
      viewport: { width: 1280, height: 800 },
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    });
    const page = await context.newPage();

    // ── 2. Navigate via Google ────────────────────────────────────────────────
    try {
      await page.goto('https://www.google.com', { waitUntil: 'domcontentloaded', timeout: 20_000 });

      // Accept EU consent dialog if present
      try {
        await page.locator('button').filter({ hasText: /accept all|accetta tutto|alles akzeptieren|tout accepter/i }).first().click({ timeout: 4_000 });
      } catch { /* no consent dialog */ }

      await page.locator('textarea[name="q"], input[name="q"]').fill('fetch-tube.com');
      await page.keyboard.press('Enter');
      await page.waitForLoadState('domcontentloaded', { timeout: 15_000 });

      // Click the first organic result pointing to fetch-tube.com
      await page.locator('a[href*="fetch-tube.com"]').first().click({ timeout: 10_000 });
      await page.waitForSelector('textarea', { timeout: 10_000 });
      pass('navigate_google', `landed on ${page.url()}`);
    } catch (e) {
      // Fallback: navigate directly if Google is blocked or shows CAPTCHA
      log.warn({ err: (e as Error).message }, 'healthcheck: Google navigation failed — falling back to direct URL');
      steps.push({ name: 'navigate_google', ok: false, detail: (e as Error).message });
      await page.goto(SITE_URL, { waitUntil: 'domcontentloaded', timeout: 20_000 });
      await page.waitForSelector('textarea', { timeout: 15_000 });
      pass('navigate_direct', SITE_URL);
    }

    // ── 3. Fill YouTube URL in textarea ──────────────────────────────────────
    try {
      await page.fill('textarea', testVideoUrl);
      pass('fill_url', testVideoUrl);
    } catch (e) { fail('fill_url', (e as Error).message); }

    // ── 4. Submit and capture job ID ──────────────────────────────────────────
    let jobId: string | undefined;
    // Also capture the origin the browser actually used so polling goes to the
    // same host (the frontend may call http://localhost:4000 or the live origin).
    let jobApiOrigin: string = API_BASE;
    page.on('response', async (resp) => {
      if (resp.url().includes('/api/downloads') && resp.request().method() === 'POST') {
        try {
          const body = await resp.json() as { jobId?: string };
          if (body.jobId) {
            jobId = body.jobId;
            jobApiOrigin = new URL(resp.url()).origin;
          }
        } catch { /* ignore */ }
      }
    });

    try {
      await page.click('button[type="submit"]');
      const deadline = Date.now() + 15_000;
      while (!jobId && Date.now() < deadline) {
        await new Promise<void>((r) => setTimeout(r, 300));
      }
      if (!jobId) fail('submit', 'could not capture job ID from API response within 15 s');
      pass('submit', `jobId=${jobId} api=${jobApiOrigin}`);
    } catch (e) {
      if (!jobId) fail('submit', (e as Error).message);
    }

    // ── 5. Poll status API until completed ───────────────────────────────────
    try {
      await pollStatus(jobId!, jobApiOrigin);
      pass('poll_status', `jobId=${jobId} completed`);
    } catch (e) { fail('poll_status', (e as Error).message); }

    // ── 6. Click download link and capture file ───────────────────────────────
    try {
      const [download] = await Promise.all([
        page.waitForEvent('download', { timeout: 60_000 }),
        page.click('a[download]'),
      ]);
      const p = await download.path();
      if (!p) fail('download_file', 'Playwright returned null download path');
      downloadPath = p!;
      pass('download_file', downloadPath);
    } catch (e) { fail('download_file', (e as Error).message); }

    // ── 7. Verify file has bytes ──────────────────────────────────────────────
    try {
      const { size } = fs.statSync(downloadPath!);
      if (size === 0) fail('verify_size', 'file is 0 bytes');
      pass('verify_size', `${size} bytes`);
    } catch (e) { fail('verify_size', (e as Error).message); }

    const durationMs = Date.now() - start;
    log.info({ durationMs, steps: steps.length }, 'healthcheck: PASS');
    return { ok: true, durationMs, timestamp, steps };

  } catch {
    const durationMs = Date.now() - start;
    log.error({ durationMs }, 'healthcheck: FAIL');
    return { ok: false, durationMs, timestamp, steps };

  } finally {
    if (downloadPath) {
      try { fs.unlinkSync(downloadPath); } catch { /* ignore */ }
    }
    if (browser) await browser.close().catch(() => { /* ignore */ });
  }
}

function buildEmailBody(report: Report): string {
  const failed = report.steps.find((s) => !s.ok);
  const lines  = [
    `fetch-tube.com health check — FAILED`,
    ``,
    `Time     : ${report.timestamp} (Europe/Sarajevo)`,
    `Duration : ${(report.durationMs / 1000).toFixed(1)} s`,
    ``,
    `Steps:`,
    ...report.steps.map((s) => `  ${s.ok ? '✓' : '✗'} ${s.name}${s.detail ? ` — ${s.detail}` : ''}`),
  ];
  if (failed) {
    lines.push('', `Failed at: ${failed.name}`, failed.detail ? `Error: ${failed.detail}` : '');
  }
  return lines.join('\n');
}

export function startHealthCheckLoop(): void {
  if (!SITE_URL) return;

  log.info({ intervalMs: INTERVAL_MS, site: SITE_URL }, 'healthcheck: loop started');

  const run = async () => {
    log.info('healthcheck: starting scheduled run');
    const report = await runHealthCheck();

    if (!report.ok && ALERT_TO) {
      await sendMail({
        to: ALERT_TO,
        subject: `[fetch-tube] Health check FAILED — ${report.timestamp}`,
        text: buildEmailBody(report),
      }).catch((err) => log.error({ err: (err as Error).message }, 'healthcheck: failed to send alert'));
    }
  };

  // First run 3 minutes after startup (let the server warm up), then every INTERVAL_MS.
  setTimeout(() => {
    void run();
    setInterval(() => void run(), INTERVAL_MS);
  }, 3 * 60_000);
}

import fs from 'fs';
import path from 'path';
import { logger } from './logger';

// Cookie pool — rotates YouTube account cookies across downloads.
//
// Configuration (all in .env):
//   YT_ACCOUNT_1=email:password   up to YT_ACCOUNT_10
//   COOKIES_DIR            Directory where cookie files are stored. Default: /app/cookies
//   COOKIE_MAX_AGE_MS      How long a cookie file is considered fresh. Default: 7 days.
//   COOKIE_REFRESH_INTERVAL_MS  Background refresh interval. Default: 30 min.
//   COOKIE_LOGIN_TIMEOUT_MS     Max time allowed for a single Playwright login. Default: 60 s.
//
// On each call to getNextCookiePath():
//   - Advances round-robin cursor to the next account
//   - If that account's cookie file is missing or stale, triggers a fresh login
//   - If login fails, automatically falls through to the next account
//   - Returns the path to the Netscape cookie file, or undefined if all accounts fail
//
// startCookieRefreshLoop() runs a background timer that proactively refreshes
// stale cookies so they are ready before a job picks them up.

const COOKIES_DIR        = process.env.COOKIES_DIR                ?? '/app/cookies';
const MAX_AGE_MS         = parseInt(process.env.COOKIE_MAX_AGE_MS         ?? String(7 * 24 * 60 * 60 * 1000), 10);
const REFRESH_INTERVAL   = parseInt(process.env.COOKIE_REFRESH_INTERVAL_MS ?? String(30 * 60 * 1000), 10);
const LOGIN_TIMEOUT      = parseInt(process.env.COOKIE_LOGIN_TIMEOUT_MS   ?? '60000', 10);

const log = logger.child({ component: 'cookiePool' });

interface Account {
  index: number;
  email: string;
  password: string;
  cookiePath: string;
}

function loadAccounts(): Account[] {
  const accounts: Account[] = [];
  for (let i = 1; i <= 10; i++) {
    const val = process.env[`YT_ACCOUNT_${i}`];
    if (!val) continue;
    const colonIdx = val.indexOf(':');
    if (colonIdx === -1) {
      log.warn({ var: `YT_ACCOUNT_${i}` }, 'skipping account — expected format email:password');
      continue;
    }
    const email    = val.slice(0, colonIdx).trim();
    const password = val.slice(colonIdx + 1).trim();
    accounts.push({
      index: i,
      email,
      password,
      cookiePath: path.join(COOKIES_DIR, `account${i}.txt`),
    });
  }
  if (accounts.length > 0) {
    log.info({ count: accounts.length }, 'cookie pool loaded');
  }
  return accounts;
}

export const cookieAccounts: readonly Account[] = loadAccounts();

let _cursor = 0;

function isFresh(cookiePath: string): boolean {
  const stat = fs.statSync(cookiePath, { throwIfNoEntry: false });
  if (!stat || stat.size === 0) return false;
  return Date.now() - stat.mtimeMs < MAX_AGE_MS;
}

async function loginAccount(account: Account): Promise<void> {
  const { loginAndSaveCookies } = await import('./ytLogin');
  const timer = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error('login timed out')), LOGIN_TIMEOUT),
  );
  await Promise.race([loginAndSaveCookies(account.email, account.password, account.cookiePath), timer]);
}

// Returns the cookie file path for the next account in rotation.
// If the selected account's cookies are stale, triggers a Playwright login.
// If that login fails, automatically tries the next account(s) in order.
// Returns undefined only if every configured account fails.
export async function getNextCookiePath(): Promise<string | undefined> {
  if (cookieAccounts.length === 0) return undefined;

  for (let attempt = 0; attempt < cookieAccounts.length; attempt++) {
    const account = cookieAccounts[_cursor % cookieAccounts.length];
    _cursor = (_cursor + 1) % cookieAccounts.length;

    if (isFresh(account.cookiePath)) {
      log.info({ account: account.email, cookiePath: account.cookiePath }, 'cookie pool: using cached cookies');
      return account.cookiePath;
    }

    log.info({ account: account.email }, 'cookie pool: file missing or stale — starting Playwright login');
    try {
      await loginAccount(account);
      log.info({ account: account.email, cookiePath: account.cookiePath }, 'cookie pool: login succeeded, cookies saved');
      return account.cookiePath;
    } catch (err) {
      log.warn(
        { account: account.email, err: (err as Error).message, attemptsLeft: cookieAccounts.length - attempt - 1 },
        'cookie pool: login failed — trying next account',
      );
    }
  }

  log.error('cookie pool: all accounts failed — job will run without cookies');
  return undefined;
}

// Proactively refreshes every account whose cookie file is missing or stale.
// Called by the background refresh loop and on worker startup.
export async function refreshAllCookies(): Promise<void> {
  if (cookieAccounts.length === 0) return;
  log.info('cookie pool: running background refresh');

  for (const account of cookieAccounts) {
    if (isFresh(account.cookiePath)) {
      log.info({ account: account.email }, 'cookie pool: refresh — cookies still fresh, skipping');
      continue;
    }
    log.info({ account: account.email }, 'cookie pool: refresh — logging in');
    try {
      await loginAccount(account);
      log.info({ account: account.email, cookiePath: account.cookiePath }, 'cookie pool: refresh succeeded');
    } catch (err) {
      log.error({ account: account.email, err: (err as Error).message }, 'cookie pool: refresh failed for account');
    }
  }
}

// Starts a background interval that proactively refreshes stale cookies.
// Call once on worker startup. The first refresh fires after one interval
// (cookies are always fresh on a clean start).
export function startCookieRefreshLoop(): void {
  if (cookieAccounts.length === 0) return;
  log.info({ intervalMs: REFRESH_INTERVAL }, 'cookie pool: starting background refresh loop');
  setInterval(() => { void refreshAllCookies(); }, REFRESH_INTERVAL);
}

export function hasCookiePool(): boolean {
  return cookieAccounts.length > 0;
}

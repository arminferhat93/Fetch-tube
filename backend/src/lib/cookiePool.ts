import fs from 'fs';
import path from 'path';
import { logger } from './logger';

// Cookie pool — rotates YouTube account cookies across downloads.
//
// Configuration (all in .env):
//   YT_ACCOUNT_1=email:password
//   YT_ACCOUNT_2=email:password
//   YT_ACCOUNT_3=email:password
//   COOKIES_DIR   Directory where cookie files are stored. Default: /app/cookies
//   COOKIE_MAX_AGE_MS  How long a cookie file is considered fresh. Default: 7 days.
//
// On each call to getNextCookiePath():
//   - Advances round-robin cursor to the next account
//   - If that account's cookie file is missing or stale, triggers a fresh login
//   - Returns the path to the Netscape cookie file, or undefined if no accounts configured

const COOKIES_DIR   = process.env.COOKIES_DIR    ?? '/app/cookies';
const MAX_AGE_MS    = parseInt(process.env.COOKIE_MAX_AGE_MS ?? String(7 * 24 * 60 * 60 * 1000), 10);
const LOGIN_TIMEOUT = parseInt(process.env.COOKIE_LOGIN_TIMEOUT_MS ?? '60000', 10);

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

// Returns the cookie file path for the next account in rotation.
// Triggers a fresh login if the cookie file is missing or stale.
// Returns undefined if no accounts are configured or login fails.
export async function getNextCookiePath(): Promise<string | undefined> {
  if (cookieAccounts.length === 0) return undefined;

  // Advance cursor first so consecutive calls always pick different accounts
  const account = cookieAccounts[_cursor % cookieAccounts.length];
  _cursor = (_cursor + 1) % cookieAccounts.length;

  if (isFresh(account.cookiePath)) {
    log.info({ account: account.email, cookiePath: account.cookiePath }, 'cookie pool: using cached cookies');
    return account.cookiePath;
  }

  log.info({ account: account.email }, 'cookie pool: file missing or stale — starting Playwright login');
  try {
    const { loginAndSaveCookies } = await import('./ytLogin');
    const timer = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('login timed out')), LOGIN_TIMEOUT),
    );
    await Promise.race([loginAndSaveCookies(account.email, account.password, account.cookiePath), timer]);
    log.info({ account: account.email, cookiePath: account.cookiePath }, 'cookie pool: login succeeded, cookies saved');
    return account.cookiePath;
  } catch (err) {
    log.error({ account: account.email, err: (err as Error).message }, 'cookie pool: login failed — job will run without cookies');
    return undefined;
  }
}

export function hasCookiePool(): boolean {
  return cookieAccounts.length > 0;
}

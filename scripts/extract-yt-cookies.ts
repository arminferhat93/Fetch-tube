#!/usr/bin/env tsx
// Manual YouTube cookie extractor.
// Usage:
//   npx tsx scripts/extract-yt-cookies.ts login     — open browser for manual sign-in
//   npx tsx scripts/extract-yt-cookies.ts export    — re-export cookies from saved profile
//   npx tsx scripts/extract-yt-cookies.ts status    — check whether a session exists
//   npx tsx scripts/extract-yt-cookies.ts path      — print the cookies file path

import { login, exportCookies, isLoggedIn, getCookiesPath } from '../backend/src/services/youtubeCookies';

const cmd = process.argv[2];

(async () => {
  switch (cmd) {
    case 'login':
      await login();
      break;

    case 'export':
      await exportCookies();
      break;

    case 'status':
      console.log(isLoggedIn() ? 'signed in — cookies present' : 'not signed in — run: login');
      break;

    case 'path':
      console.log(getCookiesPath());
      break;

    default:
      console.error('Usage: extract-yt-cookies.ts <login|export|status|path>');
      process.exit(1);
  }
})().catch((err) => {
  console.error('[error]', (err as Error).message);
  process.exit(1);
});

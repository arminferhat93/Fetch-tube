// Input validation for all user-controlled API fields.
// All validation lives here so it can be unit-tested independently of Express.

export const VIDEO_ID_RE    = /^[A-Za-z0-9_-]{11}$/;
export const PLAYLIST_ID_RE = /^(?:PL|FL|UU|LL)[A-Za-z0-9_-]{10,}$/;

const ALLOWED_BITRATES  = new Set([128, 192, 320]);
const ALLOWED_QUALITIES = new Set([720, 1080, 1440]);
export const MAX_IDS = 50;

const ALLOWED_YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtu.be',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
]);

export function isValidVideoId(id: string): boolean {
  return VIDEO_ID_RE.test(id);
}

export function isValidPlaylistId(id: string): boolean {
  return PLAYLIST_ID_RE.test(id);
}

// Returns true only for https:// YouTube URLs with no userinfo component.
// Used as defense-in-depth inside download-mp3.ts even though the controller
// already validates that only bare video IDs arrive.
export function isAllowedYouTubeUrl(urlString: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(urlString);
  } catch {
    return false;
  }
  if (parsed.protocol !== 'https:') return false;
  if (!ALLOWED_YOUTUBE_HOSTS.has(parsed.hostname)) return false;
  if (parsed.username || parsed.password) return false;
  return true;
}

export interface CreateDownloadBody {
  ids?: unknown;
  playlist?: unknown;
  mode?: unknown;
  bitrate?: unknown;
  quality?: unknown;
}

// Returns an error string on failure, null on success.
export function validateCreateDownload(body: CreateDownloadBody): string | null {
  const { ids, playlist, mode, bitrate, quality } = body;

  const hasIds      = Array.isArray(ids) && ids.length > 0;
  const hasPlaylist = typeof playlist === 'string' && playlist.trim().length > 0;
  if (!hasIds && !hasPlaylist) {
    return 'Provide at least one id in ids[] or a playlist ID';
  }

  if (mode !== undefined && mode !== 'audio' && mode !== 'video') {
    return 'mode must be "audio" or "video"';
  }

  if (Array.isArray(ids)) {
    if (ids.length > MAX_IDS) return `ids must not exceed ${MAX_IDS} items`;
    for (const id of ids) {
      if (typeof id !== 'string') return 'Each id must be a string';
      if (!isValidVideoId(id.trim())) {
        return `Invalid video ID: "${id.slice(0, 50)}"`;
      }
    }
  }

  if (hasPlaylist) {
    if (!isValidPlaylistId((playlist as string).trim())) {
      return 'Invalid playlist ID (must start with PL, FL, UU, or LL)';
    }
  }

  if (bitrate !== undefined) {
    if (typeof bitrate !== 'number' || !ALLOWED_BITRATES.has(bitrate)) {
      return 'bitrate must be 128, 192, or 320';
    }
  }

  if (quality !== undefined) {
    if (typeof quality !== 'number' || !ALLOWED_QUALITIES.has(quality)) {
      return 'quality must be 720, 1080, or 1440';
    }
  }

  return null;
}

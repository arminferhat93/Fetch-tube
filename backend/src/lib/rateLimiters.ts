import rateLimit from 'express-rate-limit';

const limitMessage = (msg: string) => ({ error: msg });

// 5 new jobs per IP per minute.
// Creating a job is expensive: it spawns yt-dlp + potentially ffmpeg.
// Reduced from 10 to prevent a single IP from saturating the worker pool
// (WORKER_CONCURRENCY=3, DOWNLOAD_CONCURRENCY=5 → up to 15 yt-dlp processes
// can be running at once from just two back-to-back limit windows).
export const createJobLimiter = rateLimit({
  windowMs: 60_000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: limitMessage('Too many download requests. Try again in a minute.'),
});

// 120 status polls per IP per minute — frontend polls every 2 s, so 30/min normally.
// 120 gives 4× headroom for multiple browser tabs or brief polling spikes.
export const statusLimiter = rateLimit({
  windowMs: 60_000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
});

// 20 file downloads per IP per minute.
export const fileLimiter = rateLimit({
  windowMs: 60_000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: limitMessage('Too many file requests. Try again in a minute.'),
});

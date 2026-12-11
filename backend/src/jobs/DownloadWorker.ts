import { Worker, UnrecoverableError } from 'bullmq';
import { redisConnection } from '../queues/download.queue';
import { processDownloadJob } from '../services/DownloadService';
import { ensureStorageDir, cleanupOldFiles } from '../services/ZipService';
import { logger } from '../lib/logger';
import { isPermanentError } from '../download/download-mp3';
import { isCircuitOpen, recordBotDetection } from '../lib/ytCircuitBreaker';
import { acquireYtSlot, releaseYtSlot, resetSemaphore } from '../lib/ytSemaphore';
import { getProxy, banProxy } from '../lib/ytProxyPool';
import type { DownloadJobData, DownloadJobResult } from '../types/index';

const WORKER_CONCURRENCY = parseInt(process.env.WORKER_CONCURRENCY ?? '3', 10);

// Optional stagger delay (ms) between consecutive YouTube job starts.
// Adds natural spacing on top of the global concurrency semaphore.
// Set YOUTUBE_MIN_JOB_INTERVAL_MS=5000 to enforce a 5-second gap between jobs.
const MIN_JOB_INTERVAL_MS = parseInt(process.env.YOUTUBE_MIN_JOB_INTERVAL_MS ?? '0', 10);

const log = logger.child({ component: 'worker' });

// Extract the error code prefix from messages formatted as "[CODE] description".
function extractErrorCode(message: string): string {
  return message.match(/^\[([A-Z_]+)\]/)?.[1] ?? '';
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function startDownloadWorker(): Worker<DownloadJobData, DownloadJobResult> {
  const worker = new Worker<DownloadJobData, DownloadJobResult>(
    'downloads',
    async (job) => {
      const jobLog = log.child({ jobId: job.id });
      jobLog.info({ mode: job.data.mode, tracks: job.data.ids?.length ?? 0, playlist: job.data.playlist ?? null }, 'job started');

      // Try to acquire a global YouTube concurrency slot. If none are available,
      // throw a retriable error so BullMQ retries with backoff after other jobs finish.
      const acquired = await acquireYtSlot(job.id!);
      if (!acquired) {
        // CONCURRENCY_LIMIT is NOT in PERMANENT_ERROR_CODES — BullMQ will retry.
        throw new Error('[CONCURRENCY_LIMIT] YouTube concurrency limit reached. Will retry shortly.');
      }

      // Select a proxy from the pool before the job starts (round-robin, skip banned).
      const proxy = await getProxy();
      if (proxy) jobLog.debug({ proxy: proxy.replace(/\/\/[^@]+@/, '//***@') }, 'using proxy');

      try {
        // Stagger job starts to reduce request density.
        if (MIN_JOB_INTERVAL_MS > 0) {
          await sleep(MIN_JOB_INTERVAL_MS);
        }

        // Don't start work if the circuit is already open from recent bot errors.
        // BOT_DETECTION is in PERMANENT_ERROR_CODES so this becomes UnrecoverableError below.
        if (await isCircuitOpen()) {
          throw new Error('[BOT_DETECTION] YouTube is temporarily blocking requests from this server IP. Please try again in a few minutes.');
        }

        const result = await processDownloadJob(
          job.id!,
          job.data,
          async (pct) => { await job.updateProgress(pct); },
          proxy,
        );
        jobLog.info({ fileCount: result.fileCount, failedCount: result.failedCount, isZip: result.isZip }, 'job completed');
        return result;
      } catch (err) {
        const errorCode = extractErrorCode((err as Error).message);

        // Both BOT_DETECTION and LOGIN_REQUIRED indicate YouTube is blocking this IP.
        // Track them together so the circuit breaker opens on either.
        if (errorCode === 'BOT_DETECTION' || errorCode === 'LOGIN_REQUIRED') {
          await recordBotDetection();
          // Ban the proxy that served this job so the pool rotates to a different one.
          if (proxy) await banProxy(proxy);
        }

        // 403 is also a signal that this proxy's IP is blocked.
        if (errorCode === 'HTTP_403' && proxy) {
          await banProxy(proxy);
        }

        if (isPermanentError(errorCode)) {
          // Permanent failures will never succeed on retry — skip the retry queue immediately.
          throw new UnrecoverableError((err as Error).message);
        }
        throw err;
      } finally {
        await releaseYtSlot(job.id!);
      }
    },
    {
      connection: redisConnection,
      concurrency: WORKER_CONCURRENCY,
      lockDuration: 300_000,   // 5 min — max time a job can run without renewing its lock
      lockRenewTime: 60_000,   // renew every 1 min (must be < lockDuration / 2)
    },
  );

  worker.on('failed', (job, err) => {
    log.error({ jobId: job?.id, err: err.message }, 'job failed');
  });

  log.info({ concurrency: WORKER_CONCURRENCY }, 'worker started');

  // Discard semaphore slots from jobs killed during the previous container exit.
  // On startup there are no running jobs, so the counter must be zero.
  void resetSemaphore();

  // Clean up files older than 1 h that were left behind by a previous restart
  ensureStorageDir();
  cleanupOldFiles();

  return worker;
}

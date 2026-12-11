import { Worker, UnrecoverableError } from 'bullmq';
import { redisConnection } from '../queues/download.queue';
import { processDownloadJob } from '../services/DownloadService';
import { ensureStorageDir, cleanupOldFiles } from '../services/ZipService';
import { logger } from '../lib/logger';
import { isPermanentError } from '../download/download-mp3';
import { isCircuitOpen, recordBotDetection } from '../lib/ytCircuitBreaker';
import type { DownloadJobData, DownloadJobResult } from '../types/index';

const WORKER_CONCURRENCY = parseInt(process.env.WORKER_CONCURRENCY ?? '3', 10);
const log = logger.child({ component: 'worker' });

// Extract the error code prefix from messages formatted as "[CODE] description".
function extractErrorCode(message: string): string {
  return message.match(/^\[([A-Z_]+)\]/)?.[1] ?? '';
}

export function startDownloadWorker(): Worker<DownloadJobData, DownloadJobResult> {
  const worker = new Worker<DownloadJobData, DownloadJobResult>(
    'downloads',
    async (job) => {
      const jobLog = log.child({ jobId: job.id });
      jobLog.info({ mode: job.data.mode, tracks: job.data.ids?.length ?? 0, playlist: job.data.playlist ?? null }, 'job started');

      try {
        // Don't start work if the circuit is already open from recent bot errors.
        // BOT_DETECTION is in PERMANENT_ERROR_CODES so this becomes UnrecoverableError below.
        if (await isCircuitOpen()) {
          throw new Error('[BOT_DETECTION] YouTube is temporarily blocking requests from this server IP. Please try again in a few minutes.');
        }

        const result = await processDownloadJob(
          job.id!,
          job.data,
          async (pct) => { await job.updateProgress(pct); },
        );
        jobLog.info({ fileCount: result.fileCount, failedCount: result.failedCount, isZip: result.isZip }, 'job completed');
        return result;
      } catch (err) {
        const errorCode = extractErrorCode((err as Error).message);
        if (errorCode === 'BOT_DETECTION') {
          await recordBotDetection();
        }
        if (isPermanentError(errorCode)) {
          // Permanent failures will never succeed on retry — skip the retry queue immediately.
          throw new UnrecoverableError((err as Error).message);
        }
        throw err;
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

  // Clean up files older than 1 h that were left behind by a previous restart
  ensureStorageDir();
  cleanupOldFiles();

  return worker;
}

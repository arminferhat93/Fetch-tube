import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import type { Request, Response } from 'express';
import { downloadQueue } from '../queues/download.queue';
import { ensureStorageDir, scheduleCleanup } from '../services/ZipService';
import { logger } from '../lib/logger';
import { validateCreateDownload } from '../lib/validate';
import type { DownloadJobResult } from '../types/index';

const log = logger.child({ component: 'controller' });

const STORAGE_DIR = path.resolve(process.env.STORAGE_DIR ?? '/tmp/downloads');

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
function isValidJobId(id: string): boolean {
  return UUID_RE.test(id);
}

// Ensure the file path is within STORAGE_DIR to block path traversal.
function isWithinStorageDir(filePath: string): boolean {
  const resolved = path.resolve(filePath);
  return resolved.startsWith(STORAGE_DIR + path.sep);
}

// HTTP headers are ASCII-only. Use RFC 5987 to send a UTF-8 filename alongside
// an ASCII fallback so browsers that don't support filename* still get something.
function contentDisposition(filename: string): string {
  const ascii = filename.replace(/[^\x20-\x7E]/g, '').trim() || 'download';
  const encoded = encodeURIComponent(filename);
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encoded}`;
}

export async function createDownload(req: Request, res: Response): Promise<void> {
  const body = req.body as Record<string, unknown>;

  const error = validateCreateDownload(body);
  if (error) {
    res.status(400).json({ error });
    return;
  }

  const ids      = Array.isArray(body.ids)            ? (body.ids as string[]).map(s => s.trim()) : [];
  const playlist = typeof body.playlist === 'string'  ? body.playlist.trim()                      : undefined;
  const mode     = (body.mode as 'audio' | 'video')   ?? 'audio';
  const bitrate  = typeof body.bitrate === 'number'   ? body.bitrate                              : undefined;
  const quality  = typeof body.quality === 'number'   ? body.quality                              : undefined;

  const job = await downloadQueue.add('download', {
    ids,
    playlist,
    mode,
    bitrate,
    quality,
  }, { jobId: randomUUID() });

  log.info({ jobId: job.id, mode, ids: ids.length, playlist: playlist ?? null }, 'job queued');
  res.status(202).json({ jobId: job.id, status: 'processing' });
}

export async function getDownloadStatus(req: Request, res: Response): Promise<void> {
  const { jobId } = req.params;
  if (!isValidJobId(jobId)) { res.status(400).json({ error: 'Invalid job ID' }); return; }

  const job = await downloadQueue.getJob(jobId);
  if (!job) { res.status(404).json({ error: 'Job not found' }); return; }

  const state    = await job.getState();
  const progress = job.progress;

  switch (state) {
    case 'completed': {
      const rv = job.returnvalue as DownloadJobResult | null;
      res.json({
        status:        'completed',
        fileCount:     rv?.fileCount     ?? 0,
        failedCount:   rv?.failedCount   ?? 0,
        fileSizeBytes: rv?.fileSizeBytes ?? 0,
        isZip:         rv?.isZip         ?? true,
      });
      break;
    }
    case 'failed': {
      const reason = job.failedReason ?? '';
      const match = reason.match(/^\[([A-Z_]+)\]\s*([\s\S]*)/);
      const errorCode = match?.[1];
      const error = match ? match[2].trim() : reason;
      res.json({ status: 'failed', error: error || 'Download failed.', ...(errorCode ? { errorCode } : {}) });
      break;
    }
    case 'active':  res.json({ status: 'active', progress: typeof progress === 'number' ? progress : 0 }); break;
    default:        res.json({ status: 'waiting' });
  }
}

export async function downloadFile(req: Request, res: Response): Promise<void> {
  const { jobId } = req.params;
  if (!isValidJobId(jobId)) { res.status(400).json({ error: 'Invalid job ID' }); return; }

  const job = await downloadQueue.getJob(jobId);
  if (!job) { res.status(404).json({ error: 'Job not found' }); return; }

  const state = await job.getState();
  if (state !== 'completed') {
    res.status(409).json({ error: 'Job not completed yet', status: state });
    return;
  }

  const rv = job.returnvalue as DownloadJobResult | null;
  if (!rv?.filePath || !fs.existsSync(rv.filePath)) {
    res.status(410).json({ error: 'File has expired or was not found' });
    return;
  }

  const { filePath, filename, isZip } = rv;

  // Guard against path traversal via tampered Redis job data.
  if (!isWithinStorageDir(filePath)) {
    log.warn({ jobId, filePath }, 'path traversal blocked on file download');
    res.status(403).json({ error: 'Invalid file path' });
    return;
  }

  const stat        = fs.statSync(filePath);
  const contentType = isZip
    ? 'application/zip'
    : filePath.endsWith('.mp4') ? 'video/mp4' : 'audio/mpeg';

  log.info({ jobId, filename, isZip, bytes: stat.size }, 'streaming file to client');

  res.setHeader('Content-Type', contentType);
  res.setHeader('Content-Disposition', contentDisposition(filename));
  res.setHeader('Content-Length', stat.size);

  ensureStorageDir();
  const fileStream = fs.createReadStream(filePath);
  fileStream.pipe(res);

  res.on('finish', () => {
    log.info({ jobId }, 'file delivered');
    scheduleCleanup(filePath);
  });
  fileStream.on('error', (err) => {
    log.error({ jobId, err: err.message }, 'file stream error');
    if (!res.headersSent) res.status(500).json({ error: 'Failed to stream file' });
  });
}

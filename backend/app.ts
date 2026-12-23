import createError from 'http-errors';
import express, { type Request, type Response, type NextFunction } from 'express';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import http from 'http';
import { logger } from './src/lib/logger';
import downloadRoutes from './src/routes/download.routes';
import healthRoutes from './src/routes/health.routes';
import { startDownloadWorker } from './src/jobs/DownloadWorker';
import { startHealthCheckLoop } from './src/jobs/HealthCheck';
import { sendTestEmail, isMailerConfigured } from './src/lib/mailer';

const app = express();
const isProd = process.env.NODE_ENV === 'production';

// Trust exactly one proxy hop (Nginx).
// Without this, req.ip is always Nginx's internal IP and all users share
// one rate-limit bucket instead of being tracked individually.
app.set('trust proxy', 1);

// Security headers.
// CSP is off in development because Swagger UI uses inline scripts.
// In production, Swagger is not mounted, so full CSP is safe.
app.use(helmet({
  contentSecurityPolicy: isProd ? {
    useDefaults: false,
    directives: {
      defaultSrc:   ["'self'"],
      scriptSrc:    ["'self'"],
      styleSrc:     ["'self'", "'unsafe-inline'"],
      imgSrc:       ["'self'", "data:", "https:"],
      connectSrc:   ["'self'"],
      fontSrc:      ["'self'", "https://fonts.gstatic.com"],
      objectSrc:    ["'none'"],
      mediaSrc:     ["'self'"],
      frameSrc:     ["'none'"],
      baseUri:      ["'self'"],
      formAction:   ["'self'"],
    },
  } : false,
}));

// CORS — restrict to a known origin in production via CORS_ORIGIN env var.
// Default '*' is acceptable locally; set CORS_ORIGIN=https://fetch-tube.com in production.
const corsOrigin = process.env.CORS_ORIGIN ?? '*';
app.use(cors({ origin: corsOrigin }));

// HTTP request logging
app.use(pinoHttp({
  logger,
  customLogLevel: (_req, res, err) => {
    if (err || res.statusCode >= 500) return 'error';
    if (res.statusCode >= 400) return 'warn';
    return 'info';
  },
  customSuccessMessage: (req, res) => `${req.method} ${req.url} ${res.statusCode}`,
  serializers: {
    req: (req) => ({ id: req.id, method: req.method, url: req.url, remoteAddress: req.remoteAddress }),
    res: (res) => ({ statusCode: res.statusCode }),
  },
}));

// Body parsing — 10 kb cap prevents oversized-payload attacks
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false, limit: '10kb' }));

app.use(express.static(path.join(__dirname, 'public')));

// API routes (rate limiters applied per-route inside the router)
app.use('/api', downloadRoutes);
app.use('/api', healthRoutes);

// Swagger UI — development and staging only; never expose in production
if (!isProd) {
  // Dynamic require so the YAML file and swagger-ui deps are only loaded in dev
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const yaml         = require('js-yaml') as typeof import('js-yaml');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const swaggerUi    = require('swagger-ui-express') as typeof import('swagger-ui-express');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const fs           = require('fs') as typeof import('fs');
  const swaggerDoc   = yaml.load(
    fs.readFileSync(path.join(__dirname, 'swagger.yaml'), 'utf8'),
  ) as object;
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));
}

// 404
app.use((_req, _res, next) => {
  next(createError(404));
});

// Error handler — always JSON
app.use((err: { status?: number; statusCode?: number; message?: string }, _req: Request, res: Response, _next: NextFunction) => {
  const status = err.status ?? err.statusCode ?? 500;
  const message = isProd && status >= 500 ? 'Internal server error' : (err.message ?? 'Internal server error');
  res.status(status).json({ error: message });
});

// Background worker (shares process with the HTTP server)
startDownloadWorker();

const port = Number(process.env.PORT ?? 4000);
http.createServer(app).listen(port, () => {
  logger.info({ port }, 'server listening');
  checkBgutil();
  startHealthCheckLoop();
  if (isMailerConfigured()) {
    const alertTo = process.env.ALERT_EMAIL!;
    sendTestEmail(alertTo)
      .then(() => logger.info({ to: alertTo }, 'mailer: startup test email sent'))
      .catch((err) => logger.warn({ err: (err as Error).message }, 'mailer: startup test email failed'));
  }
});

function checkBgutil(): void {
  const url = process.env.PO_TOKEN_PROVIDER_URL;
  if (!url) {
    logger.warn('PO_TOKEN_PROVIDER_URL not set — yt-dlp will run without PO token support');
    return;
  }
  const req = http.get(url, (res) => {
    res.resume();
    logger.info({ url, status: res.statusCode }, 'bgutil PO token provider reachable');
  });
  req.setTimeout(5000, () => {
    req.destroy();
    logger.warn({ url }, 'bgutil PO token provider did not respond within 5 s — downloads may be degraded');
  });
  req.on('error', (err) => {
    logger.warn({ url, err: err.message }, 'bgutil PO token provider unreachable at startup — downloads may be degraded');
  });
}

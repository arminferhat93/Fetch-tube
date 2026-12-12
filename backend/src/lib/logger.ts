import pino from 'pino';

const isDev = process.env.NODE_ENV !== 'production';

// Outputs time as "2026-12-12 14:30:00" in Europe/Sarajevo timezone.
function sarajevoTimestamp(): string {
  return `,"time":"${new Date().toLocaleString('sv-SE', { timeZone: 'Europe/Sarajevo' })}"`;
}

export const logger = pino({
  level: process.env.LOG_LEVEL ?? 'info',
  timestamp: sarajevoTimestamp,
  ...(isDev && {
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: true,
        ignore: 'pid,hostname,time',
        messageFormat: '[{time}] {msg}',
        singleLine: false,
      },
    },
  }),
});

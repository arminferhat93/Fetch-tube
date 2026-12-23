import nodemailer from 'nodemailer';
import { logger } from './logger';

const log = logger.child({ component: 'mailer' });

// SMTP config from env — uses Grafana-style GF_SMTP_* variable names.
// Host may include port as "host:port". SSL is used when port is 465.
function createTransport() {
  const hostRaw  = process.env.GF_SMTP_HOST ?? '';
  const user     = process.env.GF_SMTP_USER ?? '';
  const pass     = process.env.GF_SMTP_PASSWORD ?? '';

  if (!hostRaw || !user || !pass) return null;

  const [host, portStr] = hostRaw.split(':');
  const port   = parseInt(portStr ?? '587', 10);
  const secure = port === 465; // 465 = SSL, 587 = STARTTLS

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
    tls: { rejectUnauthorized: false },
    connectionTimeout: 10_000,  // 10s to establish TCP connection
    greetingTimeout:   10_000,  // 10s for server SMTP greeting
    socketTimeout:     15_000,  // 15s of inactivity during send
  });
}

const transport = createTransport();

const FROM    = process.env.GF_SMTP_FROM_ADDRESS ?? process.env.GF_SMTP_USER ?? '';
const ALERT_TO = process.env.ALERT_EMAIL ?? '';

export function isMailerConfigured(): boolean {
  return transport !== null && ALERT_TO !== '';
}

export async function sendMail(opts: {
  to: string;
  subject: string;
  text: string;
  attachments?: { filename: string; path: string }[];
}): Promise<void> {
  if (!transport) {
    log.warn('mailer: SMTP not configured — skipping email');
    return;
  }
  const info = await transport.sendMail({
    from: FROM,
    to: opts.to,
    subject: opts.subject,
    text: opts.text,
    attachments: opts.attachments,
  });
  log.info({ to: opts.to, subject: opts.subject, messageId: info.messageId, response: info.response }, 'mailer: email sent');
}

// Sends a job-failure alert to ALERT_EMAIL.
export async function sendJobFailureAlert(jobId: string, errorMessage: string): Promise<void> {
  if (!ALERT_TO) return;
  const time = new Date().toLocaleString('sv-SE', { timeZone: 'Europe/Sarajevo' });
  await sendMail({
    to: ALERT_TO,
    subject: `[fetch-tube] Download failed — ${time}`,
    text: [
      `A download job failed on fetch-tube.com.`,
      ``,
      `Job ID : ${jobId}`,
      `Time   : ${time} (Europe/Sarajevo)`,
      `Error  : ${errorMessage}`,
    ].join('\n'),
  }).catch((err) => log.error({ err: (err as Error).message }, 'mailer: failed to send job failure alert'));
}

// Sends a cookie-login failure alert with an optional screenshot attachment.
export async function sendLoginFailureAlert(email: string, screenshotPath?: string, verifyNumber?: string): Promise<void> {
  if (!ALERT_TO) return;
  const time = new Date().toLocaleString('sv-SE', { timeZone: 'Europe/Sarajevo' });
  await sendMail({
    to: ALERT_TO,
    subject: `[fetch-tube] YouTube login failed for ${email}`,
    text: [
      `Automated YouTube login failed.`,
      ``,
      `Account : ${email}`,
      `Time    : ${time} (Europe/Sarajevo)`,
      verifyNumber ? `\nGoogle verification number shown on screen: ${verifyNumber}\n(Tap this number on your phone to approve the login.)` : '',
      ``,
      screenshotPath
        ? `A screenshot of the Google verification page is attached.`
        : `No screenshot available.`,
    ].join('\n'),
    attachments: screenshotPath ? [{ filename: 'google-verification.png', path: screenshotPath }] : undefined,
  }).catch((err) => log.error({ err: (err as Error).message }, 'mailer: failed to send login failure alert'));
}

// Sends a test email to verify SMTP config.
export async function sendTestEmail(to: string): Promise<void> {
  const time = new Date().toLocaleString('sv-SE', { timeZone: 'Europe/Sarajevo' });
  await sendMail({
    to,
    subject: '[fetch-tube] SMTP test email',
    text: `fetch-tube SMTP is working.\n\nSent at: ${time} (Europe/Sarajevo)`,
  });
}

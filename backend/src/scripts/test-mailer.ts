import { isMailerConfigured, sendTestEmail } from '../lib/mailer';

void (async () => {
  console.log('GF_SMTP_HOST   :', process.env.GF_SMTP_HOST ?? '(not set)');
  console.log('GF_SMTP_USER   :', process.env.GF_SMTP_USER ?? '(not set)');
  console.log('ALERT_EMAIL    :', process.env.ALERT_EMAIL ?? '(not set)');
  console.log('isMailerConfigured:', isMailerConfigured());

  if (!isMailerConfigured()) {
    console.log('FAIL — mailer not configured');
    process.exit(1);
  }

  const to = process.env.ALERT_EMAIL!;
  console.log(`sending test email to ${to} …`);
  await sendTestEmail(to);
  console.log('OK — email sent (check inbox/spam)');
  process.exit(0);
})();

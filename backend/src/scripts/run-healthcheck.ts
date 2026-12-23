import { runHealthCheck } from '../jobs/HealthCheck';

void (async () => {
  const report = await runHealthCheck();
  console.log(JSON.stringify(report, null, 2));
  process.exit(report.ok ? 0 : 1);
})();

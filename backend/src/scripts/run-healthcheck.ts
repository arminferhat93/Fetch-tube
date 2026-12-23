import { runHealthCheck } from '../jobs/HealthCheck';

const report = await runHealthCheck();
console.log(JSON.stringify(report, null, 2));
process.exit(report.ok ? 0 : 1);

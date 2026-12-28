import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const r01 = JSON.parse(fs.readFileSync(path.join(ROOT, 'research/results/r01-client-delivery.json'), 'utf8'));
const r02 = JSON.parse(fs.readFileSync(path.join(ROOT, 'research/results/r02-traffic-multiplier.json'), 'utf8'));
const r06 = JSON.parse(fs.readFileSync(path.join(ROOT, 'research/results/r06-network-performance.json'), 'utf8'));

if (r01.denominator !== 34 || r01.explicitNoSubscriptionCount !== 13 || r01.ratioPercent !== 38.24) {
  console.error('R01 validation failed:', r01);
  process.exit(1);
}
const s3 = r02.scenarios.find((s: any) => s.id === 'S3');
if (!s3 || s3.weightedMultiplier !== 1.5 || s3.transferable60GB !== 40) {
  console.error('R02 validation failed:', s3);
  process.exit(1);
}
if (r06.status !== 'NOT_RUN') {
  console.error('R06 must remain NOT_RUN without real authorized measurements');
  process.exit(1);
}

console.log('research:validate PASSED: R01 (13/34=38.24%), R02 (60/1.5=40GB), R06 (NOT_RUN integrity).');

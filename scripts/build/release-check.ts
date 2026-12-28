import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const registry = JSON.parse(fs.readFileSync(path.join(ROOT, 'SITE-REGISTRY.json'), 'utf8'));

console.log('=== TiZi Tools Release Eligibility Check ===');
const checks = [
  { name: 'Production Deploy Authorization', ok: Boolean(registry.authorization?.productionDeploy) },
  { name: 'Public Indexing Authorization', ok: Boolean(registry.authorization?.publicIndexing) },
  { name: 'Human Review Sign-off', ok: false },
];
for (const c of checks) {
  console.log(`- ${c.name}: ${c.ok ? 'APPROVED' : 'BLOCKED'}`);
}
if (checks.some((c) => !c.ok)) {
  console.log('release:check result: BLOCKED (private preview only; formal production release not yet authorized).');
  process.exit(1);
}

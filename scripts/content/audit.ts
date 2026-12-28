import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'PILLAR-MANIFEST.json'), 'utf8'));
const passed = manifest.pillars.filter((p: any) => p.depthGateStatus === 'PASS').length;
const total = manifest.pillars.length;
console.log(`content:audit summary: ${passed}/${total} flagship pillars met committed Han char depth.`);
if (passed < total) {
  for (const p of manifest.pillars.filter((x: any) => x.depthGateStatus !== 'PASS')) {
    console.log(`  - ${p.pageId} ${p.url}: actual ${p.actualHanChars} < committed ${p.committed} (shortfall ${p.shortfall})`);
  }
}

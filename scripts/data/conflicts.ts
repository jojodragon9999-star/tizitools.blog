import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const conflicts = JSON.parse(fs.readFileSync(path.join(ROOT, 'data-conflicts.json'), 'utf8'));
console.log(`Registered Data Conflicts (${conflicts.length}):`);
for (const c of conflicts) {
  console.log(`- [${c.conflictId}] ${c.brandId}.${c.field}: ${c.sourceA} VS ${c.sourceB} => ${c.resolutionPolicy}`);
}

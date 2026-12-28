import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const status = JSON.parse(fs.readFileSync(path.join(ROOT, 'DATA-STATUS.json'), 'utf8'));
const conflicts = JSON.parse(fs.readFileSync(path.join(ROOT, 'data-conflicts.json'), 'utf8'));

console.log('=== TiZi Tools Data Audit Summary ===');
console.log(JSON.stringify(status, null, 2));
console.log(`Open conflicts: ${conflicts.length}`);

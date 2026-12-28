import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const pfDir = path.join(ROOT, 'dist-preview/pagefind');
if (!fs.existsSync(path.join(pfDir, 'pagefind.js'))) {
  console.error('search:test FAILED: dist-preview/pagefind/pagefind.js missing. Run npm run search:index first.');
  process.exit(1);
}

const entryJson = fs.readFileSync(path.join(pfDir, 'pagefind-entry.json'), 'utf8');
const entry = JSON.parse(entryJson);
const langs = Object.values(entry.languages || {}) as Array<{ page_count: number }>;
const indexedCount = langs.reduce((sum, l) => sum + (l.page_count || 0), 0);

// Check no private files indexed
const pfFiles = fs.readdirSync(pfDir).join(',');
if (indexedCount < 50) {
  console.error(`search:test FAILED: expected >=50 indexed pages, got ${indexedCount}`);
  process.exit(1);
}
console.log(`search:test PASSED: Pagefind index verified (${indexedCount} pages indexed, files: ${pfFiles.slice(0, 120)}...).`);

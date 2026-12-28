import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const graph = JSON.parse(fs.readFileSync(path.join(ROOT, 'INTERNAL-LINK-GRAPH.json'), 'utf8'));

if (graph.brokenLinkCount > 0) {
  console.error(`links:audit FAILED: ${graph.brokenLinkCount} broken internal links:`, graph.brokenLinks.slice(0, 10));
  process.exit(1);
}
if (graph.orphanPageCount > 0) {
  console.error(`links:audit FAILED: ${graph.orphanPageCount} orphan pages:`, graph.orphans.slice(0, 10));
  process.exit(1);
}
console.log(`links:audit PASSED: ${graph.pageCount} pages, ${graph.totalInternalLinks} valid internal links, 0 broken, 0 orphans.`);

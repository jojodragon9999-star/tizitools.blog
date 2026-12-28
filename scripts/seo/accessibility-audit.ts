import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist-preview');

function walkHtml(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (ent.name === 'pagefind' || ent.name === '_astro') continue;
      walkHtml(full, out);
    } else if (ent.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const files = walkHtml(DIST);
const issues: string[] = [];
for (const f of files) {
  const rel = path.relative(DIST, f).replace(/\\/g, '/');
  const html = fs.readFileSync(f, 'utf8');
  if (!/<html[^>]*lang="zh-CN"/i.test(html)) issues.push(`${rel}: missing lang="zh-CN"`);
  if (!/<main[^>]*id="main-content"/i.test(html)) issues.push(`${rel}: missing <main id="main-content">`);
  const imgs = html.match(/<img\b[^>]*>/gi) || [];
  for (const img of imgs) {
    if (!/\balt="/i.test(img)) issues.push(`${rel}: <img> missing alt attribute`);
  }
}

if (issues.length > 0) {
  console.error(`accessibility:audit FAILED (${issues.length}):`, issues.slice(0, 10));
  process.exit(1);
}
console.log(`accessibility:audit PASSED: ${files.length} HTML pages checked (lang, main landmark, img alt).`);

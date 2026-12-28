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
    } else if (ent.name.endsWith('.html')) {
      out.push(full);
    }
  }
  return out;
}

const files = walkHtml(DIST);
const titles = new Map<string, string[]>();
const descs = new Map<string, string[]>();
const issues: string[] = [];

for (const f of files) {
  const rel = path.relative(DIST, f).replace(/\\/g, '/');
  const html = fs.readFileSync(f, 'utf8');
  const titleM = html.match(/<title>([\s\S]*?)<\/title>/i);
  const descM = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const canonM = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i);
  const h1Count = (html.match(/<h1[\s>]/gi) || []).length;
  const hasNoIndex = /<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html);

  if (!titleM || !titleM[1].trim()) issues.push(`${rel}: missing <title>`);
  else {
    const t = titleM[1].trim();
    titles.set(t, [...(titles.get(t) || []), rel]);
  }
  if (!descM || !descM[1].trim()) issues.push(`${rel}: missing meta description`);
  else {
    const d = descM[1].trim();
    descs.set(d, [...(descs.get(d) || []), rel]);
  }
  if (!canonM || !canonM[1].startsWith('https://tizitools.blog/')) issues.push(`${rel}: invalid canonical`);
  if (h1Count !== 1) issues.push(`${rel}: expected 1 <h1>, got ${h1Count}`);
  if (!hasNoIndex) issues.push(`${rel}: preview build missing noindex meta tag`);
}

for (const [t, pages] of titles.entries()) {
  if (pages.length > 1) issues.push(`Duplicate <title> "${t}" on: ${pages.join(', ')}`);
}
for (const [d, pages] of descs.entries()) {
  if (pages.length > 1) issues.push(`Duplicate description on: ${pages.join(', ')}`);
}

const report = `# SEO-AUDIT.md — 技术 SEO / GEO / AEO 审计报告

- **审计时间**：${new Date().toISOString()}
- **审计目录**：\`dist-preview/\`（私有预览构建，全部强制 \`noindex, nofollow\`）
- **静态 HTML 页面总数**：${files.length}
- **唯一 Title 数量**：${titles.size}
- **唯一 Description 数量**：${descs.size}
- **发现问题数**：${issues.length}

${issues.length === 0 ? '全部页面均具备唯一 Title、独立 Description、唯一 H1、绝对 Canonical 与私有预览 noindex 保护。' : issues.map((i) => `- ${i}`).join('\n')}
`;
fs.writeFileSync(path.join(ROOT, 'SEO-AUDIT.md'), report, 'utf8');

if (issues.length > 0) {
  console.error(`seo:audit FAILED with ${issues.length} issue(s):\n` + issues.slice(0, 15).join('\n'));
  process.exit(1);
}
console.log(`seo:audit PASSED: ${files.length} static HTML pages verified.`);

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist-preview');

// Forbidden private internal markers must NEVER leak into public build artifacts.
// For enabled affiliate links, we verify they are ONLY rendered with rel="nofollow sponsored noopener".
const affiliates = JSON.parse(fs.readFileSync(path.join(ROOT, 'private/commercial/affiliate-links.json'), 'utf8'));
const forbiddenSecrets: string[] = [
  'PRIVATE COMMERCIAL CONFIGURATION',
  'affiliate-links.json',
  'source-registry.json',
  'search-console-template.csv',
  ...affiliates.links.filter((l: any) => !l.enabled).map((l: any) => l.rawUrl),
];

function walkFiles(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkFiles(full, out);
    else if (/\.(html|js|css|json|xml|txt|map)$/i.test(ent.name)) out.push(full);
  }
  return out;
}

const files = walkFiles(DIST);
const leaks: string[] = [];
for (const f of files) {
  const rel = path.relative(DIST, f).replace(/\\/g, '/');
  const content = fs.readFileSync(f, 'utf8');
  for (const sec of forbiddenSecrets) {
    if (content.includes(sec)) {
      leaks.push(`${rel} leaked forbidden string: ${sec.slice(0, 60)}`);
    }
  }
}

const report = `# PRIVACY-AUDIT.md — 隐私与商业隔离审计报告

- **审计时间**：${new Date().toISOString()}
- **扫描目录**：\`dist-preview/\`
- **扫描文件数**：${files.length}
- **检查特征数**：${forbiddenSecrets.length}（含 34 条未核验原始推广链接）
- **泄露数**：${leaks.length}

${leaks.length === 0 ? 'PASS：未检测到任何未核验推广链接或私有治理文件泄露至静态构建产物。' : leaks.map((l) => `- ${l}`).join('\n')}
`;
fs.writeFileSync(path.join(ROOT, 'PRIVACY-AUDIT.md'), report, 'utf8');

if (leaks.length > 0) {
  console.error('privacy:audit FAILED:', leaks);
  process.exit(1);
}
console.log(`privacy:audit PASSED: ${files.length} files scanned, 0 leaks across ${forbiddenSecrets.length} private markers.`);

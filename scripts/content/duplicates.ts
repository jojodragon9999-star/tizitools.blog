import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const PILLAR_DIR = path.join(ROOT, 'src/content/pillars');
const files = fs.existsSync(PILLAR_DIR) ? fs.readdirSync(PILLAR_DIR).filter((f) => f.endsWith('.md')) : [];

const paraOwners = new Map<string, string[]>();
const fingerprints: Array<{ file: string; sha256: string; paragraphs: number }> = [];

for (const f of files) {
  const raw = fs.readFileSync(path.join(PILLAR_DIR, f), 'utf8');
  const body = raw.replace(/^---[\s\S]*?---/, '').trim();
  const sha = crypto.createHash('sha256').update(body).digest('hex');
  const paras = body
    .split(/\n{2,}/)
    .map((p) => p.replace(/\s+/g, '').trim())
    .filter((p) => p.length >= 60 && !p.startsWith('|') && !p.startsWith('#'));

  for (const p of paras) {
    const h = crypto.createHash('sha256').update(p).digest('hex').slice(0, 16);
    const list = paraOwners.get(h) || [];
    list.push(f);
    paraOwners.set(h, list);
  }
  fingerprints.push({ file: f, sha256: sha, paragraphs: paras.length });
}

const duplicateParas = Array.from(paraOwners.entries()).filter(([, owners]) => owners.length > 1);
fs.writeFileSync(
  path.join(ROOT, 'CONTENT-FINGERPRINTS.json'),
  JSON.stringify({ generatedAt: new Date().toISOString(), files: fingerprints, internalDuplicateParagraphCount: duplicateParas.length }, null, 2),
  'utf8'
);

const crossSiteMd = `# CROSS-SITE-AUDIT.md — 跨站独立性与内部查重报告

- **检测时间**：${new Date().toISOString()}
- **跨站正文比对状态**：\`NOT_RUN\`（未取得其他网站完整正文授权，依据总控第 29 节不读取未授权站点，亦不虚构通过率）
- **本站内部段落查重方法**：对 \`src/content/pillars/*.md\` 全部 >=60 字自然段落执行 SHA-256 精确哈希比对
- **检测文件数**：${fingerprints.length}
- **内部重复段落数**：${duplicateParas.length}
`;
fs.writeFileSync(path.join(ROOT, 'CROSS-SITE-AUDIT.md'), crossSiteMd, 'utf8');
console.log(`content:duplicates DONE: ${fingerprints.length} pillar files fingerprinted, ${duplicateParas.length} internal duplicate paragraphs.`);

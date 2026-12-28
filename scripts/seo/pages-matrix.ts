import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const brands = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/brands/brands.json'), 'utf8'));
const clients = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/clients/clients.json'), 'utf8'));
const pillarsPath = path.join(ROOT, 'PILLAR-MANIFEST.json');
const pillars = fs.existsSync(pillarsPath) ? JSON.parse(fs.readFileSync(pillarsPath, 'utf8')).pillars : [];

const header = 'pageId,canonicalURL,parentPageId,topicLevel,clusterId,primaryIntent,primaryKeyword,contentGrade,committedHanChars,actualHanChars,reviewStatus,indexPermission';
const rows: string[] = [header];

rows.push('PAGE-HOME,/,NONE,0,CLU-HOME,tool,梯子工具,T,0,0,NEEDS_HUMAN_REVIEW,PRIVATE_PREVIEW_ONLY');
for (const p of pillars) {
  const parent = p.level === 1 ? 'PAGE-HOME' : p.url.startsWith('/plans/') ? 'PIL-04' : p.url.startsWith('/clients/') ? 'PIL-05' : p.url.startsWith('/brands/') ? 'PAGE-BRANDS' : 'PAGE-RESEARCH';
  rows.push(`${p.pageId},${p.url},${parent},${p.level},CLU-${p.pageId},pillar,${p.keyword},${p.grade},${p.committed},${p.actualHanChars},${p.reviewStatus},PRIVATE_PREVIEW_ONLY`);
}
for (const b of brands) {
  if (b.brandId === 'kexinyun') continue;
  rows.push(`BR-${b.brandId},/brands/${b.slug}/,PAGE-BRANDS,2,CLU-BR-${b.brandId.toUpperCase()},commercial,${b.name},B,1200,0,NEEDS_HUMAN_REVIEW,PRIVATE_PREVIEW_ONLY`);
}
for (const c of clients) {
  if (c.slug === 'clash-verge-rev' || c.slug === 'shadowrocket') continue;
  rows.push(`CL-${c.clientId},/clients/${c.slug}/,PIL-05,2,CLU-CL-${c.clientId.toUpperCase()},informational,${c.name},B,1200,0,NEEDS_HUMAN_REVIEW,PRIVATE_PREVIEW_ONLY`);
}

fs.writeFileSync(path.join(ROOT, 'PAGE-KEYWORD-MATRIX.csv'), rows.join('\n'), 'utf8');
console.log(`pages:matrix DONE: ${rows.length - 1} page keyword matrix entries written -> PAGE-KEYWORD-MATRIX.csv`);

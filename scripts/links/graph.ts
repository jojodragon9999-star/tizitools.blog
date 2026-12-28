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

function fileToUrl(fullPath: string): string {
  const rel = path.relative(DIST, fullPath).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel === '404.html') return '/404.html';
  return '/' + rel.replace(/index\.html$/, '');
}

const files = walkHtml(DIST);
const allUrls = new Set(files.map(fileToUrl));
const edges: Array<{ from: string; to: string; anchor: string; valid: boolean }> = [];
const inDegree = new Map<string, number>();
for (const u of allUrls) inDegree.set(u, 0);

for (const f of files) {
  const from = fileToUrl(f);
  if (from === '/404.html') continue;
  const rawHtml = fs.readFileSync(f, 'utf8');
  const html = rawHtml
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ');
  const regex = /<a\s+[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(html)) !== null) {
    let href = m[1].trim();
    if (!href.startsWith('/') || href.startsWith('//')) continue;
    href = href.split('#')[0].split('?')[0];
    if (!href) continue;
    if (!href.endsWith('/') && !href.endsWith('.html') && !href.endsWith('.xml') && !href.endsWith('.svg')) {
      href = href + '/';
    }
    const anchor = m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);
    const valid = allUrls.has(href);
    edges.push({ from, to: href, anchor, valid });
    if (valid && from !== href) {
      inDegree.set(href, (inDegree.get(href) || 0) + 1);
    }
  }
}

const broken = edges.filter((e) => !e.valid);
const orphans = Array.from(inDegree.entries())
  .filter(([u, deg]) => u !== '/' && u !== '/404.html' && deg === 0)
  .map(([u]) => u);

const graph = {
  generatedAt: new Date().toISOString(),
  algorithmVersion: 'semantic-links-v1.0',
  weights: { semantic: 0.3, entity: 0.25, nextTask: 0.2, hierarchy: 0.15, evidence: 0.1, commercialWeight: 0 },
  pageCount: allUrls.size,
  totalInternalLinks: edges.length,
  brokenLinkCount: broken.length,
  orphanPageCount: orphans.length,
  orphans,
  brokenLinks: broken.slice(0, 50),
};

fs.writeFileSync(path.join(ROOT, 'INTERNAL-LINK-GRAPH.json'), JSON.stringify(graph, null, 2), 'utf8');

const pillarCsv = ['url,inDegree,status'];
for (const [u, deg] of inDegree.entries()) {
  if (u === '/404.html') continue;
  pillarCsv.push(`${u},${deg},${deg > 0 || u === '/' ? 'REACHABLE' : 'ORPHAN'}`);
}
fs.writeFileSync(path.join(ROOT, 'PILLAR-LINK-REPORT.csv'), pillarCsv.join('\n'), 'utf8');

console.log(`links:graph DONE: ${allUrls.size} pages, ${edges.length} internal links, ${broken.length} broken, ${orphans.length} orphans.`);

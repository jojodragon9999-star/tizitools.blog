import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist-preview');

const COMMITTED_PILLARS = [
  { pageId: 'PIL-01', name: '梯子推荐与多设备选型', url: '/recommend/', keyword: '梯子推荐', level: 1, grade: 'S++', committed: 15000 },
  { pageId: 'PIL-02', name: '机场推荐与挑选框架', url: '/airports/', keyword: '机场推荐', level: 1, grade: 'S+', committed: 12000 },
  { pageId: 'PIL-03', name: '机场流量与倍率完整指南', url: '/traffic/', keyword: '机场流量怎么算', level: 1, grade: 'S++', committed: 18000 },
  { pageId: 'PIL-04', name: '机场套餐选择与价格拆解', url: '/plans/', keyword: '机场套餐怎么选', level: 1, grade: 'S++', committed: 15000 },
  { pageId: 'PIL-05', name: '全平台机场客户端兼容大全', url: '/clients/', keyword: '机场客户端', level: 1, grade: 'S++', committed: 18000 },
  { pageId: 'PIL-06', name: 'Clash 与 Mihomo 知识体系', url: '/clash/', keyword: 'Clash教程', level: 1, grade: 'S++', committed: 16000 },
  { pageId: 'PIL-07', name: '机场故障排查与分层诊断树', url: '/fix/', keyword: '机场故障排查', level: 1, grade: 'S++', committed: 18000 },
  { pageId: 'PIL-08', name: '月付年付区别与一次性套餐对比', url: '/plans/payment-cycle/', keyword: '机场月付年付区别', level: 2, grade: 'S+', committed: 10000 },
  { pageId: 'PIL-09', name: 'Clash Verge Rev 下载与使用指南', url: '/clients/clash-verge-rev/', keyword: 'Clash Verge Rev', level: 2, grade: 'S+', committed: 12000 },
  { pageId: 'PIL-10', name: 'Shadowrocket 小火箭使用指南', url: '/clients/shadowrocket/', keyword: 'Shadowrocket', level: 2, grade: 'S+', committed: 10000 },
  { pageId: 'PIL-11', name: '可信云套餐、客户端与资料分析', url: '/brands/kexinyun/', keyword: '可信云', level: 2, grade: 'S+', committed: 10000 },
  { pageId: 'PIL-12', name: 'R01 机场专属客户端交付调查', url: '/research/client-delivery/', keyword: '机场专属客户端', level: 2, grade: 'S+', committed: 10000 },
];

function extractBodyHanCount(html: string): number {
  const match = html.match(/<article[^>]*data-content-body[^>]*>([\s\S]*?)<\/article>/i);
  let region = match ? match[1] : '';
  if (!region) {
    const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
    region = mainMatch ? mainMatch[1] : '';
  }
  // Exclude tables, code blocks, scripts, styles, nav, aside, data-pagefind-ignore blocks
  region = region
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<table[\s\S]*?<\/table>/gi, ' ')
    .replace(/<pre[\s\S]*?<\/pre>/gi, ' ')
    .replace(/<code[\s\S]*?<\/code>/gi, ' ')
    .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<aside[\s\S]*?<\/aside>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  const matches = region.match(/\p{Script=Han}/gu);
  return matches ? matches.length : 0;
}

function urlToHtmlPath(url: string): string {
  if (url === '/') return path.join(DIST, 'index.html');
  const clean = url.replace(/^\/|\/$/g, '');
  return path.join(DIST, clean, 'index.html');
}

const results = COMMITTED_PILLARS.map((p) => {
  const filePath = urlToHtmlPath(p.url);
  const exists = fs.existsSync(filePath);
  const actualHan = exists ? extractBodyHanCount(fs.readFileSync(filePath, 'utf8')) : 0;
  const metCommitment = actualHan >= p.committed;
  return {
    ...p,
    exists,
    actualHanChars: actualHan,
    shortfall: Math.max(0, p.committed - actualHan),
    depthGateStatus: metCommitment ? 'PASS' : 'NEEDS_EXPANSION',
    reviewStatus: 'NEEDS_HUMAN_REVIEW',
  };
});

fs.writeFileSync(path.join(ROOT, 'PILLAR-MANIFEST.json'), JSON.stringify({ updatedAt: new Date().toISOString(), pillars: results }, null, 2), 'utf8');
fs.writeFileSync(path.join(ROOT, 'PAGE-DEPTH-MANIFEST.json'), JSON.stringify({ updatedAt: new Date().toISOString(), committedPillars: results }, null, 2), 'utf8');

const csvHeader = 'pageId,canonicalURL,primaryKeyword,topicLevel,contentGrade,committedHanChars,actualHanChars,depthGateStatus,reviewStatus';
const csvRows = results.map((r) => `${r.pageId},${r.url},${r.keyword},${r.level},${r.grade},${r.committed},${r.actualHanChars},${r.depthGateStatus},${r.reviewStatus}`);
fs.writeFileSync(path.join(ROOT, 'CONTENT-STATUS.csv'), [csvHeader, ...csvRows].join('\n'), 'utf8');
fs.writeFileSync(path.join(ROOT, 'CONTENT-PLAN.csv'), [csvHeader, ...csvRows].join('\n'), 'utf8');
fs.writeFileSync(path.join(ROOT, 'CONTENT-QUALITY-REPORT.csv'), [csvHeader, ...csvRows].join('\n'), 'utf8');

console.log('=== Flagship Effective Han Character Count (dist-preview static HTML) ===');
for (const r of results) {
  console.log(`${r.pageId} ${r.url.padEnd(28)} | ${r.grade.padEnd(3)} | ${String(r.actualHanChars).padStart(6)} / ${r.committed} | ${r.depthGateStatus}`);
}

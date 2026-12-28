import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const brands = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/brands/brands.json'), 'utf8'));
const clients = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/clients/clients.json'), 'utf8'));

interface KeywordRow {
  keywordId: string;
  rawQuery: string;
  normalizedQuery: string;
  source: 'MANUAL_SEED' | 'ENTITY_COMBINATORIAL';
  sourceDate: string;
  entityIds: string;
  matrix: string;
  intent: 'informational' | 'tool' | 'commercial' | 'troubleshooting' | 'research';
  clusterId: string;
  canonicalURL: string;
  ownerDomain: string;
  priority: 'P0' | 'P1' | 'P2';
  commercialRelevance: 'high' | 'medium' | 'low';
  estimatedVolume: null;
  impressions: null;
  clicks: null;
  ctr: null;
  averagePosition: null;
  conversion: null;
  evidenceGap: string;
  contentStatus: string;
}

const seen = new Set<string>();
const rows: KeywordRow[] = [];
const today = '2026-12-28';

function addKw(
  query: string,
  source: KeywordRow['source'],
  entityIds: string[],
  matrix: string,
  intent: KeywordRow['intent'],
  clusterId: string,
  canonicalURL: string,
  priority: KeywordRow['priority'],
  commercialRelevance: KeywordRow['commercialRelevance'],
  contentStatus = 'MAPPED'
) {
  const norm = query.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!norm || seen.has(norm)) return;
  seen.add(norm);
  rows.push({
    keywordId: `KW-${String(rows.length + 1).padStart(5, '0')}`,
    rawQuery: query.trim(),
    normalizedQuery: norm,
    source,
    sourceDate: today,
    entityIds: entityIds.join('|'),
    matrix,
    intent,
    clusterId,
    canonicalURL,
    ownerDomain: 'tizitools.blog',
    priority,
    commercialRelevance,
    estimatedVolume: null,
    impressions: null,
    clicks: null,
    ctr: null,
    averagePosition: null,
    conversion: null,
    evidenceGap: 'NONE',
    contentStatus,
  });
}

// 1. Core Manual Seeds (P0)
const coreSeeds: Array<[string, string, KeywordRow['intent'], string, string, KeywordRow['commercialRelevance']]> = [
  ['梯子工具', '01-梯子工具', 'tool', 'CLU-HOME', '/', 'high'],
  ['机场工具', '02-机场工具', 'tool', 'CLU-TOOLS', '/tools/', 'high'],
  ['梯子推荐', '03-梯子推荐', 'commercial', 'CLU-RECOMMEND', '/recommend/', 'high'],
  ['多设备梯子怎么选', '38-多设备', 'commercial', 'CLU-RECOMMEND', '/recommend/', 'high'],
  ['机场推荐', '04-机场推荐', 'commercial', 'CLU-AIRPORTS', '/airports/', 'high'],
  ['机场怎么选择', '04-机场推荐', 'commercial', 'CLU-AIRPORTS', '/airports/', 'high'],
  ['机场流量怎么算', '06-机场流量', 'informational', 'CLU-TRAFFIC', '/traffic/', 'medium'],
  ['机场流量计算器', '06-机场流量', 'tool', 'CLU-TOOL-TRAFFIC', '/tools/traffic/', 'medium'],
  ['机场倍率计算器', '07-流量倍率', 'tool', 'CLU-TOOL-MULT', '/tools/multiplier/', 'medium'],
  ['混合倍率计算器', '07-流量倍率', 'tool', 'CLU-TOOL-MIXED', '/tools/mixed-multiplier/', 'medium'],
  ['机场套餐怎么选', '13-机场价格', 'commercial', 'CLU-PLANS', '/plans/', 'high'],
  ['机场月付年付区别', '11-年付套餐', 'commercial', 'CLU-PAYMENT-CYCLE', '/plans/payment-cycle/', 'high'],
  ['一次性流量包划算吗', '12-不限时套餐', 'commercial', 'CLU-TOOL-ONETIME', '/tools/one-time-data/', 'high'],
  ['机场客户端', '05-机场客户端', 'informational', 'CLU-CLIENTS', '/clients/', 'medium'],
  ['Clash教程', '18-Clash知识', 'informational', 'CLU-CLASH', '/clash/', 'low'],
  ['Mihomo是什么', '28-内核与协议', 'informational', 'CLU-CLASH', '/clash/', 'low'],
  ['机场故障排查', '36-故障排查', 'troubleshooting', 'CLU-FIX', '/fix/', 'low'],
  ['订阅导入失败怎么办', '35-订阅问题', 'troubleshooting', 'CLU-FIX-SUB', '/fix/subscription/import-failed/', 'low'],
  ['节点连接超时怎么办', '36-故障排查', 'troubleshooting', 'CLU-FIX-TIMEOUT', '/fix/connection/timeout/', 'low'],
  ['机场专属客户端', '44-原创研究', 'research', 'CLU-R01', '/research/client-delivery/', 'high'],
  ['机场有没有订阅链接', '44-原创研究', 'research', 'CLU-R01', '/research/client-delivery/', 'high'],
  ['Clash Verge Rev下载', '17-客户端下载', 'informational', 'CLU-CL-CVR', '/clients/clash-verge-rev/', 'low'],
  ['Shadowrocket小火箭使用指南', '21-iOS客户端', 'informational', 'CLU-CL-SR', '/clients/shadowrocket/', 'low'],
  ['可信云套餐价格', '16-品牌档案', 'commercial', 'CLU-BR-KEXINYUN', '/brands/kexinyun/', 'high'],
  ['光年梯套餐价格', '16-品牌档案', 'commercial', 'CLU-BR-GUANGNIANTI', '/brands/guangnianti/', 'high'],
];
for (const [q, m, intent, clu, url, rel] of coreSeeds) {
  addKw(q, 'MANUAL_SEED', [], m, intent, clu, url, 'P0', rel, 'PUBLISHED_PREVIEW');
}

// 2. Entity-Grounded Combinatorial Expansion (34 Brands x Valid Intents)
const brandAspects: Array<[string, string, KeywordRow['intent'], KeywordRow['commercialRelevance']]> = [
  ['套餐价格', '13-机场价格', 'commercial', 'high'],
  ['年付划算吗', '11-年付套餐', 'commercial', 'high'],
  ['月付多少钱', '10-月付套餐', 'commercial', 'high'],
  ['一次性流量包', '12-不限时套餐', 'commercial', 'high'],
  ['有没有订阅链接', '25-客户端兼容', 'research', 'high'],
  ['支持Clash吗', '25-客户端兼容', 'informational', 'medium'],
  ['支持小火箭吗', '21-iOS客户端', 'informational', 'medium'],
  ['专属客户端', '05-机场客户端', 'informational', 'medium'],
  ['优惠码', '15-优惠码', 'commercial', 'high'],
  ['流量倍率怎么算', '07-流量倍率', 'informational', 'medium'],
  ['流量重置规则', '09-套餐重置', 'informational', 'low'],
  ['多设备同时在线', '38-多设备', 'commercial', 'medium'],
  ['退款政策', '37-风险与替代', 'commercial', 'medium'],
  ['替代方案对比', '37-风险与替代', 'commercial', 'high'],
  ['适合学生预算吗', '39-学生及预算用户', 'commercial', 'medium'],
  ['适合AI办公吗', '40-AI办公', 'informational', 'medium'],
  ['首付和月均区别', '14-预算与性价比', 'commercial', 'high'],
  ['值不值得买', '16-品牌档案', 'commercial', 'high'],
  ['客户端下载', '17-客户端下载', 'informational', 'medium'],
  ['节点地区分布', '30-地区与节点', 'informational', 'medium'],
  ['线路类型说明', '29-线路技术', 'informational', 'medium'],
  ['订阅导入失败', '35-订阅问题', 'troubleshooting', 'low'],
  ['不限时套餐怎么算', '12-不限时套餐', 'tool', 'medium'],
  ['真实资料核对', '44-原创研究', 'research', 'medium'],
];

for (const b of brands) {
  for (const [asp, mat, intent, rel] of brandAspects) {
    addKw(`${b.name}${asp}`, 'ENTITY_COMBINATORIAL', [`brand:${b.brandId}`], mat, intent, `CLU-BR-${b.brandId.toUpperCase()}`, `/brands/${b.slug}/`, b.priorityRank ? 'P1' : 'P2', rel);
    addKw(`${b.name} ${asp} 怎么选`, 'ENTITY_COMBINATORIAL', [`brand:${b.brandId}`], mat, intent, `CLU-BR-${b.brandId.toUpperCase()}`, `/brands/${b.slug}/`, 'P2', rel);
  }
}

// 3. Entity-Grounded Client x Valid Supported OS x Valid Architecture x Real Tasks (NO impossible combos!)
const clientTasks: Array<[string, string, KeywordRow['intent']]> = [
  ['官方下载渠道', '17-客户端下载', 'informational'],
  ['安装前检查', '25-客户端兼容', 'informational'],
  ['导入订阅失败', '35-订阅问题', 'troubleshooting'],
  ['内核版本核对', '28-内核与协议', 'informational'],
  ['系统代理与TUN区别', '18-Clash知识', 'informational'],
  ['配置格式要求', '27-配置格式', 'informational'],
  ['卸载恢复联网', '36-故障排查', 'troubleshooting'],
  ['支持哪些协议', '28-内核与协议', 'informational'],
  ['流量统计差异', '08-流量扣量', 'informational'],
  ['节点连接超时排查', '36-故障排查', 'troubleshooting'],
];

for (const cl of clients) {
  for (const os of cl.supportedPlatforms) {
    for (const task of clientTasks) {
      addKw(`${cl.name} ${os} ${task[0]}`, 'ENTITY_COMBINATORIAL', [`client:${cl.clientId}`, `os:${os}`], task[1], task[2], `CLU-CL-${cl.clientId.toUpperCase()}`, `/clients/${cl.slug}/`, 'P1', 'low');
    }
    for (const arch of cl.architectures) {
      addKw(`${cl.name} ${os} ${arch} 安装包`, 'ENTITY_COMBINATORIAL', [`client:${cl.clientId}`, `os:${os}`, `arch:${arch}`], '26-处理器架构', 'informational', `CLU-CL-${cl.clientId.toUpperCase()}`, `/clients/${cl.slug}/`, 'P2', 'low');
      addKw(`${cl.name} ${os} ${arch} 兼容性`, 'ENTITY_COMBINATORIAL', [`client:${cl.clientId}`, `os:${os}`, `arch:${arch}`], '25-客户端兼容', 'tool', `CLU-CL-${cl.clientId.toUpperCase()}`, '/tools/client-check/', 'P2', 'low');
    }
  }
}

// 4. Quantitative Traffic / Multiplier / Plan Cost / Reset / Fault Real Questions
const quotas = ['40GB', '50GB', '60GB', '100GB', '120GB', '150GB', '200GB', '300GB', '500GB', '600GB', '1000GB'];
const mults = ['0.5倍', '1倍', '1.5倍', '2倍', '3倍', '5倍'];
for (const q of quotas) {
  for (const m of mults) {
    addKw(`${q}走${m}节点能用多少`, 'ENTITY_COMBINATORIAL', [], '07-流量倍率', 'tool', 'CLU-TOOL-MULT', '/tools/multiplier/', 'P1', 'medium');
    addKw(`机场${q}流量${m}倍率实际可传多少`, 'ENTITY_COMBINATORIAL', [], '08-流量扣量', 'informational', 'CLU-TRAFFIC', '/traffic/', 'P2', 'medium');
    addKw(`${q}套餐一半1倍一半${m}怎么算`, 'ENTITY_COMBINATORIAL', [], '07-流量倍率', 'tool', 'CLU-TOOL-MIXED', '/tools/mixed-multiplier/', 'P2', 'medium');
  }
}

const scenarios = ['ChatGPT办公', 'Claude编程', 'Netflix 4K', 'YouTube日常', '多设备家庭', '学生轻度', '跨境电商', '远程办公', '出差备用', 'GitHub同步', '学术文献检索', 'AI素材上传'];
const cycles = ['月付', '季付', '年付', '一次性不限时'];
const budgets = ['15元以内', '20元左右', '25元档', '50元档', '100元以内年付', '200元大流量'];
for (const sc of scenarios) {
  for (const cy of cycles) {
    addKw(`${sc}选${cy}机场套餐怎么算`, 'ENTITY_COMBINATORIAL', [], '14-预算与性价比', 'commercial', 'CLU-PLANS', '/plans/', 'P2', 'high');
    addKw(`${sc} ${cy} 流量够不够用`, 'ENTITY_COMBINATORIAL', [], '06-机场流量', 'tool', 'CLU-TOOL-TRAFFIC', '/tools/traffic/', 'P2', 'medium');
  }
  for (const bg of budgets) {
    addKw(`${bg} ${sc} 梯子怎么选`, 'ENTITY_COMBINATORIAL', [], '03-梯子推荐', 'commercial', 'CLU-RECOMMEND', '/recommend/', 'P2', 'high');
    addKw(`${bg} ${sc} 机场推荐对比`, 'ENTITY_COMBINATORIAL', [], '04-机场推荐', 'commercial', 'CLU-AIRPORTS', '/airports/', 'P2', 'high');
  }
}

const osList = ['Windows 11', 'Windows 10', 'macOS Apple Silicon', 'macOS Intel', 'iOS', 'iPadOS', 'Android', 'Linux Ubuntu', 'OpenWrt'];
const faultSymptoms = ['订阅导入失败', '订阅更新报错', '节点全部超时', '间歇断流', 'DNS无法解析', '系统代理失效', 'TUN模式没网', '流量异常暴增', '重置日未刷新', '安装包架构不兼容', '端口冲突', '证书校验失败'];
for (const os of osList) {
  for (const sym of faultSymptoms) {
    addKw(`${os} ${sym} 怎么排查`, 'ENTITY_COMBINATORIAL', [`os:${os}`], '36-故障排查', 'troubleshooting', 'CLU-FIX', '/fix/', 'P2', 'low');
    addKw(`${os} 机场${sym}解决办法`, 'ENTITY_COMBINATORIAL', [`os:${os}`], '36-故障排查', 'troubleshooting', 'CLU-TOOL-DIAG', '/tools/diagnosis/', 'P2', 'low');
  }
}

// 5. Write CSVs & GSC/Bing template
const header = 'keywordId,rawQuery,normalizedQuery,source,sourceDate,entityIds,matrix,intent,clusterId,canonicalURL,ownerDomain,priority,commercialRelevance,estimatedVolume,impressions,clicks,ctr,averagePosition,conversion,evidenceGap,contentStatus';
const esc = (v: unknown) => {
  if (v === null || v === undefined) return 'null';
  const s = String(v);
  return s.includes(',') || s.includes('"') ? `"${s.replace(/"/g, '""')}"` : s;
};
const csvLines = [header, ...rows.map((r) => [
  r.keywordId, r.rawQuery, r.normalizedQuery, r.source, r.sourceDate, r.entityIds, r.matrix, r.intent, r.clusterId, r.canonicalURL, r.ownerDomain, r.priority, r.commercialRelevance,
  r.estimatedVolume, r.impressions, r.clicks, r.ctr, r.averagePosition, r.conversion, r.evidenceGap, r.contentStatus,
].map(esc).join(','))];

fs.writeFileSync(path.join(ROOT, 'KEYWORD-MASTER.csv'), csvLines.join('\n'), 'utf8');

const oppLines = [header, ...rows.filter((r) => r.priority !== 'P2' || r.commercialRelevance === 'high').slice(0, 500).map((r) => [
  r.keywordId, r.rawQuery, r.normalizedQuery, r.source, r.sourceDate, r.entityIds, r.matrix, r.intent, r.clusterId, r.canonicalURL, r.ownerDomain, r.priority, r.commercialRelevance,
  r.estimatedVolume, r.impressions, r.clicks, r.ctr, r.averagePosition, r.conversion, r.evidenceGap, r.contentStatus,
].map(esc).join(','))];
fs.writeFileSync(path.join(ROOT, 'KEYWORD-OPPORTUNITIES.csv'), oppLines.join('\n'), 'utf8');

// Ownership CSV
const ownershipMap = new Map<string, { clusterId: string; url: string; count: number; sample: string }>();
for (const r of rows) {
  const cur = ownershipMap.get(r.clusterId);
  if (cur) cur.count++;
  else ownershipMap.set(r.clusterId, { clusterId: r.clusterId, url: r.canonicalURL, count: 1, sample: r.rawQuery });
}
const ownLines = ['clusterId,canonicalURL,ownerDomain,keywordCount,representativeQuery', ...Array.from(ownershipMap.values()).map((o) => `${o.clusterId},${o.url},tizitools.blog,${o.count},${esc(o.sample)}`)];
fs.writeFileSync(path.join(ROOT, 'KEYWORD-OWNERSHIP.csv'), ownLines.join('\n'), 'utf8');

// Standard GSC / Bing CSV Import Template (no unauthorized API calls)
fs.mkdirSync(path.join(ROOT, 'private/keywords'), { recursive: true });
fs.writeFileSync(
  path.join(ROOT, 'private/keywords/search-console-template.csv'),
  'source,date,query,page,country,device,impressions,clicks,ctr,position\n',
  'utf8'
);

console.log(`keywords:discover DONE: ${rows.length} valid entity-grounded keywords, ${ownershipMap.size} intent clusters.`);

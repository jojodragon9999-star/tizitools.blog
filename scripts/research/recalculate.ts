import fs from 'node:fs';
import path from 'node:path';
import { calculateMixedByWeight } from '../../src/lib/calculators/traffic';
import { calculatePlanCost } from '../../src/lib/pricing/plans';

const ROOT = process.cwd();
const brands = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/brands/brands.json'), 'utf8'));
const plans = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/plans/plans.json'), 'utf8'));
const clients = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/clients/clients.json'), 'utf8'));

fs.mkdirSync(path.join(ROOT, 'research/results'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'research/methodology'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'research/sanitized'), { recursive: true });

// R01: Client Delivery Survey
const noSubBrands = brands.filter((b: any) => b.explicitNoSubscriptionLink);
const r01 = {
  researchId: 'R01',
  title: '34家机场客户端交付方式调查',
  version: '1.0.0',
  observedAt: '2026-12-28',
  sourceEvidence: ['EV-BRANDS-V22', 'EV-KEXINYUN-01'],
  denominator: brands.length,
  explicitNoSubscriptionCount: noSubBrands.length,
  ratioPercent: Math.round((noSubBrands.length / brands.length) * 10000) / 100,
  otherCount: brands.length - noSubBrands.length,
  explicitNoSubscriptionBrandIds: noSubBrands.map((b: any) => b.brandId),
  explicitNoSubscriptionBrandNames: noSubBrands.map((b: any) => b.name),
  limitations: '仅反映当前静态授权文本声明，另21家不得直接推定为支持第三方订阅；后续现场核验需建立新版本快照。',
  recalculateCommand: 'npm run research:recalculate',
  status: 'COMPLETED_SNAPSHOT',
};

// R02: Traffic Multiplier Scenarios (CALCULATED)
const r02Scenarios = [
  { id: 'S1', name: '100% 1x', weights: [{ weightPercent: 100, multiplier: 1 }] },
  { id: 'S2', name: '75% 1x + 25% 2x', weights: [{ weightPercent: 75, multiplier: 1 }, { weightPercent: 25, multiplier: 2 }] },
  { id: 'S3', name: '50% 1x + 50% 2x', weights: [{ weightPercent: 50, multiplier: 1 }, { weightPercent: 50, multiplier: 2 }] },
  { id: 'S4', name: '100% 1.5x', weights: [{ weightPercent: 100, multiplier: 1.5 }] },
  { id: 'S5', name: '100% 2x', weights: [{ weightPercent: 100, multiplier: 2 }] },
].map((sc) => {
  const q60 = calculateMixedByWeight(sc.weights, 60);
  const q150 = calculateMixedByWeight(sc.weights, 150);
  const q300 = calculateMixedByWeight(sc.weights, 300);
  return {
    id: sc.id,
    name: sc.name,
    weightedMultiplier: q60.ok ? q60.weightedMultiplier : null,
    transferable60GB: q60.ok ? q60.transferableFromQuotaGB : null,
    transferable150GB: q150.ok ? q150.transferableFromQuotaGB : null,
    transferable300GB: q300.ok ? q300.transferableFromQuotaGB : null,
  };
});

const r02 = {
  researchId: 'R02',
  title: '流量倍率与实际可传输额度情景演算',
  version: '1.0.0',
  dataType: 'CALCULATED',
  scenarios: r02Scenarios,
  recalculateCommand: 'npm run research:recalculate',
  status: 'COMPLETED_CALCULATED',
};

// R03: Payment Cycle Cash Outlay
const r03Series = [1, 2, 3, 4, 6, 12].map((months) => {
  const annual96 = calculatePlanCost({ firstPayment: 96, billingMonths: 12, monthlyQuotaGB: 60, plannedUsageMonths: months });
  const monthly25 = calculatePlanCost({ firstPayment: 25, billingMonths: 1, monthlyQuotaGB: 150, plannedUsageMonths: months });
  return {
    plannedUsageMonths: months,
    annual96Outlay: annual96.ok ? annual96.totalCashOutlayForPlannedMonths : null,
    monthly25Outlay: monthly25.ok ? monthly25.totalCashOutlayForPlannedMonths : null,
  };
});
const r03 = {
  researchId: 'R03',
  title: '机场首付、月均与使用期限成本研究',
  version: '1.0.0',
  dataType: 'CALCULATED',
  series: r03Series,
  status: 'COMPLETED_CALCULATED',
};

// R04: Client Platform Compatibility Matrix
const platforms = ['Windows', 'Android', 'iOS/iPadOS', 'macOS', 'Linux', 'OpenWrt'];
const r04 = {
  researchId: 'R04',
  title: '客户端与系统版本兼容性矩阵',
  version: '1.0.0',
  testStatus: 'DOCS_ONLY',
  platformCounts: Object.fromEntries(
    platforms.map((p) => [p, clients.filter((c: any) => c.supportedPlatforms.includes(p)).length])
  ),
  status: 'COMPLETED_DOCS_ONLY',
};

// R05: Baseline Price Snapshot
const r05 = {
  researchId: 'R05',
  title: '长期价格变化研究（基线快照）',
  version: '2026-12-28-v1',
  snapshotDate: '2026-12-28',
  totalPlansRecorded: plans.length,
  personalPlans: plans.filter((p: any) => !p.isCustomEnterprise).length,
  customPlans: plans.filter((p: any) => p.isCustomEnterprise).length,
  limitations: '首份基线快照，尚无历史对比曲线；禁止补造过去价格走势。',
  status: 'BASELINE_SNAPSHOT_ONLY',
};

// R06: Network Performance Observation Plan (NOT_RUN)
const r06 = {
  researchId: 'R06',
  title: '真实网络性能长期观察方案（28/90/365天规划）',
  version: '1.0.0',
  status: 'NOT_RUN',
  reason: '未获得自有或明确授权的真实测试订阅与观测环境；仅完成方法论、字段设计与复算口径，绝不伪造实测结论。',
  metricsDefinition: {
    successRate: 'successCount / executedCount',
    planCompletionRate: 'executedCount / plannedCount',
    jitter: 'meanAbsDiff(adjacentValidLatencyMs)',
    timeoutPolicy: 'timeout and unexecuted tracked separately, never cast to 0ms',
  },
};

fs.writeFileSync(path.join(ROOT, 'research/results/r01-client-delivery.json'), JSON.stringify(r01, null, 2), 'utf8');
fs.writeFileSync(path.join(ROOT, 'research/results/r02-traffic-multiplier.json'), JSON.stringify(r02, null, 2), 'utf8');
fs.writeFileSync(path.join(ROOT, 'research/results/r03-payment-cost.json'), JSON.stringify(r03, null, 2), 'utf8');
fs.writeFileSync(path.join(ROOT, 'research/results/r04-client-compatibility.json'), JSON.stringify(r04, null, 2), 'utf8');
fs.writeFileSync(path.join(ROOT, 'research/results/r05-price-snapshot-2026-12-28.json'), JSON.stringify(r05, null, 2), 'utf8');
fs.writeFileSync(path.join(ROOT, 'research/results/r06-network-performance.json'), JSON.stringify(r06, null, 2), 'utf8');

const manifest = {
  updatedAt: new Date().toISOString(),
  studies: [
    { researchId: 'R01', status: r01.status, file: 'research/results/r01-client-delivery.json', keyMetric: `${r01.explicitNoSubscriptionCount}/${r01.denominator} (${r01.ratioPercent}%)` },
    { researchId: 'R02', status: r02.status, file: 'research/results/r02-traffic-multiplier.json', keyMetric: '60GB @ 1.5x => 40GB' },
    { researchId: 'R03', status: r03.status, file: 'research/results/r03-payment-cost.json', keyMetric: '3m ¥75 vs ¥96; 4m ¥100 vs ¥96' },
    { researchId: 'R04', status: r04.status, file: 'research/results/r04-client-compatibility.json', keyMetric: '6 platforms x 28 clients (DOCS_ONLY)' },
    { researchId: 'R05', status: r05.status, file: 'research/results/r05-price-snapshot-2026-12-28.json', keyMetric: `${r05.totalPlansRecorded} baseline plans` },
    { researchId: 'R06', status: r06.status, file: 'research/results/r06-network-performance.json', keyMetric: 'NOT_RUN (no fake speed data)' },
  ],
};
fs.writeFileSync(path.join(ROOT, 'RESEARCH-MANIFEST.json'), JSON.stringify(manifest, null, 2), 'utf8');
console.log('research:recalculate DONE:', JSON.stringify(manifest, null, 2));

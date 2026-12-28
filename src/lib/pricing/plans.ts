import { round2, round4, type CalcError } from '../calculators/traffic';
import type { Brand, Plan } from '../../data/schemas';

function parseFinite(v: number | string | null | undefined): number | null {
  if (v === null || v === undefined || v === '') return null;
  const n = typeof v === 'number' ? v : Number(String(v).trim());
  return Number.isFinite(n) ? n : null;
}

// Tool 4: Plan Cost Calculator
export interface PlanCostInput {
  firstPayment: number | string | null;
  billingMonths: number | string | null;
  monthlyQuotaGB?: number | string | null;
  plannedUsageMonths?: number | string | null;
  isOneTime?: boolean;
}

export type PlanCostResult =
  | CalcError
  | {
      ok: true;
      firstPayment: number;
      billingMonths: number;
      monthlyEquivalent: number;
      unitCostPerGB: number | null;
      plannedMonths: number;
      cyclesNeeded: number;
      totalCashOutlayForPlannedMonths: number;
      effectiveMonthlyCostForPlannedMonths: number;
      notes: string[];
    };

export function calculatePlanCost(input: PlanCostInput): PlanCostResult {
  if (input.isOneTime) {
    return {
      ok: false,
      error: '一次性流量包没有月付折算价，请改用“一次性流量计算器”按总额度核算。',
    };
  }
  const pay = parseFinite(input.firstPayment);
  const months = parseFinite(input.billingMonths);
  if (pay === null || months === null) {
    return { ok: false, error: '首付金额或付款周期未知，无法判断套餐成本。' };
  }
  if (pay < 0 || pay > 100000) return { ok: false, error: '首付金额需在 0–100000 元之间。' };
  if (months <= 0 || months > 120) return { ok: false, error: '付款周期月数需在 1–120 个月之间。' };

  const planned = parseFinite(input.plannedUsageMonths ?? months);
  if (planned === null || planned <= 0 || planned > 120) {
    return { ok: false, error: '计划使用月数需在 1–120 个月之间。' };
  }

  const monthlyEq = round2(pay / months);
  const cyclesNeeded = Math.ceil(planned / months);
  const totalOutlay = round2(cyclesNeeded * pay);
  const effectiveMonthly = round2(totalOutlay / planned);

  const q = parseFinite(input.monthlyQuotaGB);
  if (q !== null && q < 0) return { ok: false, error: '每月流量额度不能为负数。' };
  const unitCost = q !== null && q > 0 ? round4(monthlyEq / q) : null;

  const notes = [
    `首付实付 ¥${round2(pay)} 与月均折算 ¥${monthlyEq}/月 已明确分离；年付折算价不代表可以按 ¥${monthlyEq} 单月购买。`,
    `假设价格不变且不支持按比例退款：计划使用 ${planned} 个月需购买 ${cyclesNeeded} 个周期，累计实付 ¥${totalOutlay}。`,
  ];

  return {
    ok: true,
    firstPayment: round2(pay),
    billingMonths: months,
    monthlyEquivalent: monthlyEq,
    unitCostPerGB: unitCost,
    plannedMonths: planned,
    cyclesNeeded,
    totalCashOutlayForPlannedMonths: totalOutlay,
    effectiveMonthlyCostForPlannedMonths: effectiveMonthly,
    notes,
  };
}

// Tool 5: One-Time Data Calculator
export interface OneTimeDataInput {
  firstPayment: number | string | null;
  totalQuotaGB: number | string | null;
  monthlyBilledGB?: number | string | null;
}

export type OneTimeDataResult =
  | CalcError
  | {
      ok: true;
      firstPayment: number;
      totalQuotaGB: number;
      costPerNominalGB: number;
      estimatedMonths: number | null;
      notes: string[];
    };

export function calculateOneTimeData(input: OneTimeDataInput): OneTimeDataResult {
  const pay = parseFinite(input.firstPayment);
  const total = parseFinite(input.totalQuotaGB);
  if (pay === null || total === null) {
    return { ok: false, error: '首付金额或一次性总流量未知，无法判断单位成本。' };
  }
  if (pay < 0 || pay > 100000) return { ok: false, error: '首付金额超出有效范围。' };
  if (total <= 0 || total > 1000000) return { ok: false, error: '一次性总额度必须大于 0 GB。' };

  const costPerGB = round4(pay / total);
  const monthly = parseFinite(input.monthlyBilledGB);
  if (monthly !== null && monthly < 0) return { ok: false, error: '周期计费量不能为负数。' };

  const estimatedMonths = monthly !== null && monthly > 0 ? round2(total / monthly) : null;
  const notes = [
    '一次性流量包按总额度核算，不提供月付折算价，也不推定服务商永久运营。',
  ];
  if (monthly === 0) {
    notes.push('周期计费量为 0 时不输出“无限可用期限”。');
  }

  return {
    ok: true,
    firstPayment: round2(pay),
    totalQuotaGB: round2(total),
    costPerNominalGB: costPerGB,
    estimatedMonths,
    notes,
  };
}

// Tool 8: Objective Plan Comparator (completely independent of commercial affiliate state!)
export interface ObjectiveCompareOptions {
  brandIds: string[];
  billingPeriod?: Plan['billingPeriod'] | 'all';
  sortBy?: 'firstPayment_asc' | 'monthlyEquivalent_asc' | 'quota_desc';
  commercialLinksEnabled?: boolean; // intentionally ignored in objective computation
}

export function compareBrandPlansObjective(
  allBrands: Brand[],
  allPlans: Plan[],
  options: ObjectiveCompareOptions
) {
  const selectedBrands = allBrands.filter((b) => options.brandIds.includes(b.brandId));
  const brandMap = new Map(selectedBrands.map((b) => [b.brandId, b]));

  const filteredPlans = allPlans
    .filter((p) => brandMap.has(p.brandId))
    .filter((p) => !p.isCustomEnterprise) // never mix enterprise custom plans with personal plans
    .filter((p) => (!options.billingPeriod || options.billingPeriod === 'all' ? true : p.billingPeriod === options.billingPeriod))
    .map((p) => {
      const b = brandMap.get(p.brandId)!;
      return {
        planId: p.planId,
        brandId: p.brandId,
        brandName: b.name,
        planName: p.planName,
        billingPeriod: p.billingPeriod,
        firstPayment: p.firstPayment,
        isStartingPrice: p.isStartingPrice,
        monthlyEquivalent: p.monthlyEquivalent,
        quota: p.quota,
        quotaUnit: p.quotaUnit,
        multiplier: p.multiplier,
        resetRule: p.resetRule,
        deliveryStatus: b.deliveryStatus,
        explicitNoSubscriptionLink: b.explicitNoSubscriptionLink,
        refundPolicyClaim: b.refundPolicyClaim,
        verificationStatus: p.verificationStatus,
      };
    });

  const sortBy = options.sortBy ?? 'firstPayment_asc';
  filteredPlans.sort((a, b) => {
    if (sortBy === 'monthlyEquivalent_asc') {
      const av = a.monthlyEquivalent ?? Number.POSITIVE_INFINITY;
      const bv = b.monthlyEquivalent ?? Number.POSITIVE_INFINITY;
      if (av !== bv) return av - bv;
    } else if (sortBy === 'quota_desc') {
      // Do NOT silently convert TB to GB for exact ranking; only rank comparable GB records first
      const av = a.quotaUnit === 'GB' && a.quota !== null ? a.quota : -1;
      const bv = b.quotaUnit === 'GB' && b.quota !== null ? b.quota : -1;
      if (av !== bv) return bv - av;
    } else {
      const av = a.firstPayment !== null && !a.isStartingPrice ? a.firstPayment : Number.POSITIVE_INFINITY;
      const bv = b.firstPayment !== null && !b.isStartingPrice ? b.firstPayment : Number.POSITIVE_INFINITY;
      if (av !== bv) return av - bv;
    }
    return a.planId.localeCompare(b.planId);
  });

  return {
    selectedBrandCount: selectedBrands.length,
    rows: filteredPlans,
    algorithmVersion: 'objective-compare-v1.0',
    commercialInfluence: false,
  };
}

// Tool 12: Pre-Purchase Checklist Evaluator
export interface PurchaseCheckItem {
  id: string;
  label: string;
  confirmed: boolean;
  riskNote: string;
}

export function evaluatePurchaseChecklist(items: PurchaseCheckItem[]) {
  const unconfirmed = items.filter((i) => !i.confirmed);
  return {
    total: items.length,
    confirmedCount: items.length - unconfirmed.length,
    unconfirmedCount: unconfirmed.length,
    unconfirmedItems: unconfirmed,
    disclaimer: '本清单仅作为消费者购前自查工具，不构成对任何服务商的官方安全认证或履约担保。',
  };
}

export interface CalcError {
  ok: false;
  error: string;
}

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function round4(n: number): number {
  return Math.round((n + Number.EPSILON) * 10000) / 10000;
}

function parseFinite(v: number | string | null | undefined): number | null {
  if (v === null || v === undefined || v === '') return null;
  const n = typeof v === 'number' ? v : Number(String(v).trim());
  if (!Number.isFinite(n)) return null;
  return n;
}

// Tool 1: Traffic Demand Calculator
export interface TrafficDemandInput {
  mode: 'daily_avg' | 'work_rest' | 'per_device';
  dailyGB?: number | string;
  workdayGB?: number | string;
  restdayGB?: number | string;
  workdays?: number | string;
  restdays?: number | string;
  cycleDays?: number | string;
  deviceCount?: number | string;
  inputIsTotalAcrossDevices?: boolean;
  perDeviceGB?: Array<number | string>;
  multiplier: number | string | null;
  reservePercent?: number | string;
}

export type TrafficDemandResult =
  | CalcError
  | {
      ok: true;
      actualTransferGB: number;
      billedGB: number;
      recommendedWithReserveGB: number;
      reservePercent: number;
      multiplierUsed: number;
      formula: string;
      notes: string[];
    };

export function calculateTrafficDemand(input: TrafficDemandInput): TrafficDemandResult {
  const mult = parseFinite(input.multiplier);
  if (mult === null) return { ok: false, error: '节点倍率未知，无法计算计费流量。' };
  if (mult < 0) return { ok: false, error: '节点倍率不能为负数。' };
  if (mult > 100) return { ok: false, error: '节点倍率超出合理范围（0–100）。' };

  const reserve = parseFinite(input.reservePercent ?? 0);
  if (reserve === null || reserve < 0 || reserve > 200) {
    return { ok: false, error: '预留比例需在 0%–200% 之间。' };
  }

  let actualTransferGB = 0;
  const notes: string[] = [];

  if (input.mode === 'per_device') {
    const list = input.perDeviceGB ?? [];
    if (list.length === 0) return { ok: false, error: '请至少输入一台设备的周期实际传输量。' };
    for (const item of list) {
      const val = parseFinite(item);
      if (val === null || val < 0 || val > 100000) {
        return { ok: false, error: '单设备传输量须为 0–100000 GB 的有效数字。' };
      }
      actualTransferGB += val;
    }
    notes.push('按各设备独立周期传输量求和，不重复乘设备数量。');
  } else if (input.mode === 'work_rest') {
    const wd = parseFinite(input.workdayGB);
    const rd = parseFinite(input.restdayGB);
    const wDays = parseFinite(input.workdays ?? 22);
    const rDays = parseFinite(input.restdays ?? 8);
    if (wd === null || rd === null || wDays === null || rDays === null) {
      return { ok: false, error: '请完整填写工作日与休息日用量及天数。' };
    }
    if (wd < 0 || rd < 0 || wDays < 0 || rDays < 0 || wDays + rDays > 366) {
      return { ok: false, error: '日均用量或天数超出有效范围。' };
    }
    const devCount = input.inputIsTotalAcrossDevices ? 1 : (parseFinite(input.deviceCount ?? 1) ?? 1);
    if (devCount <= 0 || devCount > 500) return { ok: false, error: '设备数量需在 1–500 之间。' };
    actualTransferGB = (wd * wDays + rd * rDays) * devCount;
    if (input.inputIsTotalAcrossDevices) {
      notes.push('已勾选“输入值已包含全部设备总量”，未重复乘以设备数。');
    }
  } else {
    const daily = parseFinite(input.dailyGB);
    const days = parseFinite(input.cycleDays ?? 30);
    if (daily === null || days === null) return { ok: false, error: '请输入有效的日均传输量与周期天数。' };
    if (daily < 0 || daily > 10000 || days <= 0 || days > 366) {
      return { ok: false, error: '日均传输量（0–10000 GB）或周期天数（1–366 天）超出范围。' };
    }
    const devCount = input.inputIsTotalAcrossDevices ? 1 : (parseFinite(input.deviceCount ?? 1) ?? 1);
    if (devCount <= 0 || devCount > 500) return { ok: false, error: '设备数量需在 1–500 之间。' };
    actualTransferGB = daily * days * devCount;
    if (input.inputIsTotalAcrossDevices) {
      notes.push('已勾选“输入值已包含全部设备总量”，未重复乘以设备数。');
    }
  }

  const billedGB = actualTransferGB * mult;
  const recommendedWithReserveGB = billedGB * (1 + reserve / 100);
  if (reserve > 0) {
    notes.push(`预留比例 +${reserve}% 属于用户自定义冗余假设，不代表服务商额外扣费。`);
  }
  if (mult === 0) {
    notes.push('0 倍率仅适用于资料明确注明免计费的特殊节点，不得视为无限额度承诺。');
  }

  return {
    ok: true,
    actualTransferGB: round2(actualTransferGB),
    billedGB: round2(billedGB),
    recommendedWithReserveGB: round2(recommendedWithReserveGB),
    reservePercent: reserve,
    multiplierUsed: mult,
    formula: `预计计费量 = 实际传输量(${round2(actualTransferGB)} GB) × 倍率(${mult}) = ${round2(billedGB)} GB`,
    notes,
  };
}

// Tool 2: Node Multiplier Calculator
export interface MultiplierCalcInput {
  amountGB: number | string | null;
  multiplier: number | string | null;
  mode: 'actual_to_billed' | 'quota_to_transferable';
  alreadyBilled?: boolean;
}

export type MultiplierCalcResult =
  | CalcError
  | {
      ok: true;
      inputGB: number;
      multiplier: number | null;
      resultGB: number | null;
      specialZeroRule?: boolean;
      formula: string;
      warning?: string;
    };

export function calculateNodeMultiplier(input: MultiplierCalcInput): MultiplierCalcResult {
  const amount = parseFinite(input.amountGB);
  if (amount === null) return { ok: false, error: '请输入有效的流量数值（GB）。' };
  if (amount < 0) return { ok: false, error: '流量数值不能为负数。' };
  if (amount > 1000000) return { ok: false, error: '流量数值超出合理上限（1,000,000 GB）。' };

  if (input.alreadyBilled) {
    return {
      ok: true,
      inputGB: round2(amount),
      multiplier: null,
      resultGB: round2(amount),
      formula: `已计费流量 ${round2(amount)} GB 直接返回 ${round2(amount)} GB（已禁用倍率重复乘法）`,
      warning: '输入值已属于后台计费流量，禁止再次乘以节点倍率。',
    };
  }

  const mult = parseFinite(input.multiplier);
  if (mult === null) return { ok: false, error: '节点倍率未知，无法判断计费结果。' };
  if (mult < 0) return { ok: false, error: '节点倍率不能为负数。' };
  if (mult > 100) return { ok: false, error: '节点倍率超出合理范围（0–100）。' };

  if (input.mode === 'actual_to_billed') {
    const billed = round2(amount * mult);
    return {
      ok: true,
      inputGB: round2(amount),
      multiplier: mult,
      resultGB: billed,
      specialZeroRule: mult === 0,
      formula: `计费流量 = ${round2(amount)} GB × ${mult} = ${billed} GB`,
      warning:
        mult === 0
          ? '0 倍率仅在服务商明确标注特殊免计费规则时生效，不代表无限额度承诺。'
          : undefined,
    };
  }

  // quota_to_transferable
  if (mult === 0) {
    return {
      ok: true,
      inputGB: round2(amount),
      multiplier: 0,
      resultGB: null,
      specialZeroRule: true,
      formula: '0 倍率节点不执行普通除法，也不显示无限可传输额度。',
      warning: '仅当资料明确存在特殊免计费规则时适用，请核对服务商公平使用与并发限制。',
    };
  }

  const transferable = round2(amount / mult);
  return {
    ok: true,
    inputGB: round2(amount),
    multiplier: mult,
    resultGB: transferable,
    formula: `实际可传输量 = 剩余额度(${round2(amount)} GB) ÷ 倍率(${mult}) = ${transferable} GB`,
  };
}

// Tool 3: Mixed Multiplier Calculator
export interface MixedSegmentAmount {
  label?: string;
  actualGB: number | string;
  multiplier: number | string;
}

export interface MixedSegmentWeight {
  label?: string;
  weightPercent: number | string;
  multiplier: number | string;
}

export type MixedMultiplierResult =
  | CalcError
  | {
      ok: true;
      totalActualGB: number;
      totalBilledGB: number;
      weightedMultiplier: number | null;
      transferableFromQuotaGB?: number | null;
      formula: string;
    };

export function calculateMixedByAmount(segments: MixedSegmentAmount[]): MixedMultiplierResult {
  if (!segments || segments.length === 0) return { ok: false, error: '请至少添加一组节点流量与倍率。' };
  let totalT = 0;
  let totalB = 0;
  for (const s of segments) {
    const t = parseFinite(s.actualGB);
    const m = parseFinite(s.multiplier);
    if (t === null || m === null) return { ok: false, error: '存在无效的流量或倍率输入。' };
    if (t < 0 || m < 0) return { ok: false, error: '流量与倍率均不能为负数。' };
    if (t > 1000000 || m > 100) return { ok: false, error: '输入超出合理范围。' };
    totalT += t;
    totalB += t * m;
  }
  const weighted = totalT === 0 ? null : round4(totalB / totalT);
  return {
    ok: true,
    totalActualGB: round2(totalT),
    totalBilledGB: round2(totalB),
    weightedMultiplier: weighted,
    formula:
      totalT === 0
        ? '实际总量 T = 0 GB，加权倍率为空（避免除零）'
        : `T = ${round2(totalT)} GB，B = ${round2(totalB)} GB，加权倍率 M = B / T = ${weighted}`,
  };
}

export function calculateMixedByWeight(
  segments: MixedSegmentWeight[],
  quotaGB?: number | string | null
): MixedMultiplierResult {
  if (!segments || segments.length === 0) return { ok: false, error: '请至少添加一组流量占比与倍率。' };
  let sumWeight = 0;
  let weighted = 0;
  for (const s of segments) {
    const w = parseFinite(s.weightPercent);
    const m = parseFinite(s.multiplier);
    if (w === null || m === null) return { ok: false, error: '占比或倍率输入无效。' };
    if (w < 0 || w > 100 || m < 0 || m > 100) return { ok: false, error: '占比需在 0–100%，倍率需在 0–100。' };
    sumWeight += w;
    weighted += (w / 100) * m;
  }
  if (Math.abs(sumWeight - 100) > 0.01) {
    return { ok: false, error: `各组实际传输量占比之和当前为 ${round2(sumWeight)}%，必须合计 100%。` };
  }
  const wMult = round4(weighted);
  const q = parseFinite(quotaGB);
  if (q !== null && q < 0) return { ok: false, error: '套餐额度不能为负数。' };
  const transferable = q !== null && wMult > 0 ? round2(q / wMult) : null;
  return {
    ok: true,
    totalActualGB: transferable ?? 0,
    totalBilledGB: q !== null ? round2(q) : 0,
    weightedMultiplier: wMult,
    transferableFromQuotaGB: transferable,
    formula:
      q !== null && transferable !== null
        ? `加权倍率 M = ${wMult}；${round2(q)} GB 额度可实际传输 ${round2(q)} ÷ ${wMult} = ${transferable} GB`
        : `加权倍率 M = Σ(Wi × Mi) = ${wMult}`,
  };
}

// Tool 10: Latency & Jitter Analyzer
export type LatencyResult =
  | CalcError
  | {
      ok: true;
      totalInputs: number;
      validCount: number;
      timeoutCount: number;
      missingCount: number;
      minMs: number;
      maxMs: number;
      meanMs: number;
      medianMs: number;
      p95Ms: number;
      jitterMeanAbsDiffMs: number | null;
      jitterDefinition: string;
    };

export function analyzeLatencySamples(rawTokens: string[]): LatencyResult {
  if (!rawTokens || rawTokens.length === 0) {
    return { ok: false, error: '请输入至少一条有效延迟测量值（毫秒）。' };
  }
  const valid: number[] = [];
  let timeoutCount = 0;
  let missingCount = 0;

  for (const raw of rawTokens) {
    const t = raw.trim().toLowerCase();
    if (!t || t === 'null' || t === 'na' || t === 'n/a' || t === '-') {
      missingCount++;
      continue;
    }
    if (t === 'timeout' || t === '超时' || t === 'err' || t === 'fail') {
      timeoutCount++;
      continue;
    }
    const num = Number(t.replace(/ms$/i, ''));
    if (!Number.isFinite(num) || num < 0 || num > 60000) {
      return { ok: false, error: `样本“${raw}”不是有效的延迟毫秒数（0–60000）或 timeout 标记。` };
    }
    valid.push(num);
  }

  if (valid.length === 0) {
    return { ok: false, error: '没有可用于统计的有效数字延迟样本（超时与缺失值不会当作 0）。' };
  }

  const sorted = [...valid].sort((a, b) => a - b);
  const sum = valid.reduce((a, b) => a + b, 0);
  const mean = sum / valid.length;
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const p95Idx = Math.min(sorted.length - 1, Math.ceil(sorted.length * 0.95) - 1);
  const p95 = sorted[p95Idx];

  let jitter: number | null = null;
  if (valid.length >= 2) {
    let diffSum = 0;
    for (let i = 1; i < valid.length; i++) {
      diffSum += Math.abs(valid[i] - valid[i - 1]);
    }
    jitter = round2(diffSum / (valid.length - 1));
  }

  return {
    ok: true,
    totalInputs: rawTokens.length,
    validCount: valid.length,
    timeoutCount,
    missingCount,
    minMs: round2(sorted[0]),
    maxMs: round2(sorted[sorted.length - 1]),
    meanMs: round2(mean),
    medianMs: round2(median),
    p95Ms: round2(p95),
    jitterMeanAbsDiffMs: jitter,
    jitterDefinition: '抖动采用相邻有效样本延迟差值的平均绝对值：Σ|Li - Li-1| / (N - 1)，超时与缺失值独立统计不计作 0。',
  };
}

// Tool 11: Traffic Reset Date Calculator
export type ResetRuleType = 'monthly_fixed_day' | 'purchase_day_monthly' | 'rolling_30d' | 'custom_days' | 'one_time' | 'unknown';

export interface ResetDateInput {
  rule: ResetRuleType;
  referenceDate: string; // YYYY-MM-DD (current date in UTC+8)
  purchaseDate?: string; // YYYY-MM-DD
  fixedDay?: number; // 1..31
  customCycleDays?: number;
  expiryDate?: string; // YYYY-MM-DD optional
}

export type ResetDateResult =
  | CalcError
  | {
      ok: true;
      nextResetDate: string | null;
      expiresBeforeReset: boolean;
      daysUntilReset: number | null;
      explanation: string;
    };

function parseYMD(s?: string): { y: number; m: number; d: number } | null {
  if (!s) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return { y, m: mo, d };
}

function daysInMonth(y: number, m: number): number {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

function formatUTCDate(dt: Date): string {
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function calculateResetDate(input: ResetDateInput): ResetDateResult {
  if (input.rule === 'unknown') {
    return { ok: false, error: '缺少明确的套餐重置规则，禁止猜测刷新日期；请先查阅服务商后台说明。' };
  }
  if (input.rule === 'one_time') {
    return {
      ok: true,
      nextResetDate: null,
      expiresBeforeReset: false,
      daysUntilReset: null,
      explanation: '一次性流量包不按周期自动重置，用完即止（若需续用需另购或确认是否支持付费手动重置）。',
    };
  }

  const ref = parseYMD(input.referenceDate);
  if (!ref) return { ok: false, error: '当前基准日期格式无效，请使用 YYYY-MM-DD。' };
  const refMs = Date.UTC(ref.y, ref.m - 1, ref.d);

  const exp = input.expiryDate ? parseYMD(input.expiryDate) : null;
  if (input.expiryDate && !exp) return { ok: false, error: '套餐到期日格式无效，请使用 YYYY-MM-DD。' };
  const expMs = exp ? Date.UTC(exp.y, exp.m - 1, exp.d) : null;

  let nextMs: number;
  let note = '';

  if (input.rule === 'rolling_30d' || input.rule === 'custom_days') {
    const p = parseYMD(input.purchaseDate);
    if (!p) return { ok: false, error: '滚动周期重置需提供购买日或上次重置日（YYYY-MM-DD）。' };
    const cycle = input.rule === 'rolling_30d' ? 30 : Number(input.customCycleDays ?? 0);
    if (!Number.isInteger(cycle) || cycle < 1 || cycle > 366) {
      return { ok: false, error: '自定义周期天数需为 1–366 的整数。' };
    }
    const pMs = Date.UTC(p.y, p.m - 1, p.d);
    const dayMs = 86400000;
    let k = Math.floor((refMs - pMs) / (cycle * dayMs)) + 1;
    if (k < 1) k = 1;
    nextMs = pMs + k * cycle * dayMs;
    note = `按每 ${cycle} 天滚动刷新（UTC+8 日历日）。`;
  } else {
    let targetDay = input.fixedDay ?? 1;
    if (input.rule === 'purchase_day_monthly') {
      const p = parseYMD(input.purchaseDate);
      if (!p) return { ok: false, error: '按购买日每月重置需提供购买日期（YYYY-MM-DD）。' };
      targetDay = p.d;
    }
    if (!Number.isInteger(targetDay) || targetDay < 1 || targetDay > 31) {
      return { ok: false, error: '每月重置日需在 1–31 之间。' };
    }
    const thisMonthDay = Math.min(targetDay, daysInMonth(ref.y, ref.m));
    const thisMonthMs = Date.UTC(ref.y, ref.m - 1, thisMonthDay);
    if (thisMonthMs > refMs) {
      nextMs = thisMonthMs;
    } else {
      const nextY = ref.m === 12 ? ref.y + 1 : ref.y;
      const nextM = ref.m === 12 ? 1 : ref.m + 1;
      const clampedDay = Math.min(targetDay, daysInMonth(nextY, nextM));
      nextMs = Date.UTC(nextY, nextM - 1, clampedDay);
    }
    note =
      targetDay > 28
        ? `按每月 ${targetDay} 日重置；遇到 2 月或 30 天短月份时自动顺应月末最后一天。`
        : `按每月 ${targetDay} 日重置（UTC+8）。`;
  }

  const nextStr = formatUTCDate(new Date(nextMs));
  const daysUntilReset = Math.round((nextMs - refMs) / 86400000);
  const expiresBeforeReset = expMs !== null && expMs < nextMs;

  return {
    ok: true,
    nextResetDate: nextStr,
    expiresBeforeReset,
    daysUntilReset,
    explanation: expiresBeforeReset
      ? `${note} 注意：套餐到期日（${input.expiryDate}）早于下一次重置日（${nextStr}），到期前不会再次自动刷新。`
      : `${note} 下一次预计刷新日期为 ${nextStr}（距基准日 ${daysUntilReset} 天）。`,
  };
}

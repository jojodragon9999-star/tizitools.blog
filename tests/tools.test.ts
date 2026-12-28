import { describe, it, expect } from 'vitest';
import {
  calculateTrafficDemand,
  calculateNodeMultiplier,
  calculateMixedByAmount,
  calculateMixedByWeight,
  analyzeLatencySamples,
  calculateResetDate,
} from '../src/lib/calculators/traffic';
import {
  calculatePlanCost,
  calculateOneTimeData,
  evaluatePurchaseChecklist,
} from '../src/lib/pricing/plans';

describe('TiZi Tools — 流量、倍率、成本与诊断算法测试（总控第35节）', () => {
  it('节点倍率：10×2=20, 80×1.5=120, 100÷2=50, 60÷1.5=40', () => {
    const r1 = calculateNodeMultiplier({ amountGB: 10, multiplier: 2, mode: 'actual_to_billed' });
    expect(r1.ok && r1.resultGB).toBe(20);

    const r2 = calculateNodeMultiplier({ amountGB: 80, multiplier: 1.5, mode: 'actual_to_billed' });
    expect(r2.ok && r2.resultGB).toBe(120);

    const r3 = calculateNodeMultiplier({ amountGB: 100, multiplier: 2, mode: 'quota_to_transferable' });
    expect(r3.ok && r3.resultGB).toBe(50);

    const r4 = calculateNodeMultiplier({ amountGB: 60, multiplier: 1.5, mode: 'quota_to_transferable' });
    expect(r4.ok && r4.resultGB).toBe(40);
  });

  it('已计费流量 20GB 直接返回 20GB，禁止重复乘倍率', () => {
    const r = calculateNodeMultiplier({ amountGB: 20, multiplier: 2, mode: 'actual_to_billed', alreadyBilled: true });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.resultGB).toBe(20);
  });

  it('边界条件：空值、0值、负数、小数、超大输入、未知倍率、非法字符、0倍率', () => {
    expect(calculateNodeMultiplier({ amountGB: '', multiplier: 1.5, mode: 'actual_to_billed' }).ok).toBe(false);
    expect(calculateNodeMultiplier({ amountGB: 'abc', multiplier: 1.5, mode: 'actual_to_billed' }).ok).toBe(false);
    expect(calculateNodeMultiplier({ amountGB: -5, multiplier: 1.5, mode: 'actual_to_billed' }).ok).toBe(false);
    expect(calculateNodeMultiplier({ amountGB: 10, multiplier: -1, mode: 'actual_to_billed' }).ok).toBe(false);
    expect(calculateNodeMultiplier({ amountGB: 10, multiplier: null, mode: 'actual_to_billed' }).ok).toBe(false);
    expect(calculateNodeMultiplier({ amountGB: 99999999, multiplier: 1, mode: 'actual_to_billed' }).ok).toBe(false);

    const zero = calculateNodeMultiplier({ amountGB: 0, multiplier: 2, mode: 'actual_to_billed' });
    expect(zero.ok && zero.resultGB).toBe(0);

    const dec = calculateNodeMultiplier({ amountGB: 12.5, multiplier: 1.2, mode: 'actual_to_billed' });
    expect(dec.ok && dec.resultGB).toBe(15);

    const zeroMultDiv = calculateNodeMultiplier({ amountGB: 100, multiplier: 0, mode: 'quota_to_transferable' });
    expect(zeroMultDiv.ok).toBe(true);
    if (zeroMultDiv.ok) {
      expect(zeroMultDiv.resultGB).toBeNull();
      expect(zeroMultDiv.specialZeroRule).toBe(true);
    }
  });

  it('混合倍率：30GB×1 + 10GB×2 = 50GB (加权1.25)；60GB额度一半1x一半2x -> 可传40GB (加权1.5)', () => {
    const m1 = calculateMixedByAmount([
      { actualGB: 30, multiplier: 1 },
      { actualGB: 10, multiplier: 2 },
    ]);
    expect(m1.ok).toBe(true);
    if (m1.ok) {
      expect(m1.totalActualGB).toBe(40);
      expect(m1.totalBilledGB).toBe(50);
      expect(m1.weightedMultiplier).toBe(1.25);
    }

    const m2 = calculateMixedByWeight(
      [
        { weightPercent: 50, multiplier: 1 },
        { weightPercent: 50, multiplier: 2 },
      ],
      60
    );
    expect(m2.ok).toBe(true);
    if (m2.ok) {
      expect(m2.weightedMultiplier).toBe(1.5);
      expect(m2.transferableFromQuotaGB).toBe(40);
    }

    // 比例不等于 100% 必须报错
    const badW = calculateMixedByWeight([
      { weightPercent: 40, multiplier: 1 },
      { weightPercent: 40, multiplier: 2 },
    ]);
    expect(badW.ok).toBe(false);

    // T=0 不发生除零
    const zeroT = calculateMixedByAmount([{ actualGB: 0, multiplier: 2 }]);
    expect(zeroT.ok).toBe(true);
    if (zeroT.ok) expect(zeroT.weightedMultiplier).toBeNull();
  });

  it('套餐成本：96÷12=8，首付分离；3个月25元月付=75元，4个月=100元；一次性无月付折算', () => {
    const c1 = calculatePlanCost({ firstPayment: 96, billingMonths: 12, monthlyQuotaGB: 60, plannedUsageMonths: 12 });
    expect(c1.ok).toBe(true);
    if (c1.ok) {
      expect(c1.firstPayment).toBe(96);
      expect(c1.monthlyEquivalent).toBe(8);
    }

    const c3m = calculatePlanCost({ firstPayment: 25, billingMonths: 1, plannedUsageMonths: 3 });
    expect(c3m.ok && c3m.totalCashOutlayForPlannedMonths).toBe(75);

    const c4m = calculatePlanCost({ firstPayment: 25, billingMonths: 1, plannedUsageMonths: 4 });
    expect(c4m.ok && c4m.totalCashOutlayForPlannedMonths).toBe(100);

    const oneTimeErr = calculatePlanCost({ firstPayment: 50, billingMonths: 1, isOneTime: true });
    expect(oneTimeErr.ok).toBe(false);

    const unknownCost = calculatePlanCost({ firstPayment: null, billingMonths: 1 });
    expect(unknownCost.ok).toBe(false);
  });

  it('一次性流量：50元/50GB = 1元/GB；周期计费量0不输出无限期限', () => {
    const o1 = calculateOneTimeData({ firstPayment: 50, totalQuotaGB: 50, monthlyBilledGB: 10 });
    expect(o1.ok).toBe(true);
    if (o1.ok) {
      expect(o1.costPerNominalGB).toBe(1);
      expect(o1.estimatedMonths).toBe(5);
    }

    const oZero = calculateOneTimeData({ firstPayment: 50, totalQuotaGB: 50, monthlyBilledGB: 0 });
    expect(oZero.ok).toBe(true);
    if (oZero.ok) expect(oZero.estimatedMonths).toBeNull();
  });

  it('流量需求：输入总量时不重复乘设备数', () => {
    const t = calculateTrafficDemand({
      mode: 'daily_avg',
      dailyGB: 2,
      cycleDays: 30,
      deviceCount: 4,
      inputIsTotalAcrossDevices: true,
      multiplier: 1.5,
    });
    expect(t.ok).toBe(true);
    if (t.ok) {
      expect(t.actualTransferGB).toBe(60);
      expect(t.billedGB).toBe(90);
    }
  });

  it('延迟与抖动分析 + 流量重置日（短月份/到期先于重置）+ 购买检查', () => {
    const lat = analyzeLatencySamples(['30', '40', 'timeout', '50', '-', '60']);
    expect(lat.ok).toBe(true);
    if (lat.ok) {
      expect(lat.validCount).toBe(4);
      expect(lat.timeoutCount).toBe(1);
      expect(lat.missingCount).toBe(1);
      expect(lat.medianMs).toBe(45);
      expect(lat.jitterMeanAbsDiffMs).toBe(10);
    }

    const resetFeb = calculateResetDate({
      rule: 'monthly_fixed_day',
      referenceDate: '2026-02-01',
      fixedDay: 31,
      expiryDate: '2026-02-20',
    });
    expect(resetFeb.ok).toBe(true);
    if (resetFeb.ok) {
      expect(resetFeb.nextResetDate).toBe('2026-02-28');
      expect(resetFeb.expiresBeforeReset).toBe(true);
    }

    expect(calculateResetDate({ rule: 'unknown', referenceDate: '2026-12-28' }).ok).toBe(false);

    const chk = evaluatePurchaseChecklist([
      { id: '1', label: '首付可接受', confirmed: true, riskNote: '' },
      { id: '2', label: '退款条款已阅读', confirmed: false, riskNote: '需阅读' },
    ]);
    expect(chk.unconfirmedCount).toBe(1);
  });
});

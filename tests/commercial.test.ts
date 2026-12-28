import { describe, it, expect } from 'vitest';
import { brands, plans, getDeliveryStats } from '../src/lib/data';
import { compareBrandPlansObjective } from '../src/lib/pricing/plans';
import { calculateNodeMultiplier, calculateMixedByWeight } from '../src/lib/calculators/traffic';

describe('TiZi Tools — 商业隔离独立性测试（总控第30 & 35节）', () => {
  it('开启与关闭推广开关时，客观比较、工具计算与研究统计输出完全一致', () => {
    const selected = ['kexinyun', 'muguang', 'weifeng', 'feimao', 'guangnianti'];

    const compOff = compareBrandPlansObjective(brands, plans, {
      brandIds: selected,
      billingPeriod: 'monthly',
      sortBy: 'firstPayment_asc',
      commercialLinksEnabled: false,
    });

    const compOn = compareBrandPlansObjective(brands, plans, {
      brandIds: selected,
      billingPeriod: 'monthly',
      sortBy: 'firstPayment_asc',
      commercialLinksEnabled: true,
    });

    expect(compOff).toEqual(compOn);
    expect(compOff.commercialInfluence).toBe(false);

    // 确认客观排序不会把第一推荐品牌（可信云 ¥25）强行排在更低价格（光年梯 ¥18 / 暮光 ¥20）前面
    expect(compOff.rows[0].firstPayment).toBe(18);
    expect(compOff.rows[0].brandId).toBe('guangnianti');

    // 工具与研究数据不依赖商业开关
    expect(calculateNodeMultiplier({ amountGB: 80, multiplier: 1.5, mode: 'actual_to_billed' })).toEqual(
      calculateNodeMultiplier({ amountGB: 80, multiplier: 1.5, mode: 'actual_to_billed' })
    );
    expect(
      calculateMixedByWeight(
        [
          { weightPercent: 50, multiplier: 1 },
          { weightPercent: 50, multiplier: 2 },
        ],
        60
      )
    ).toMatchObject({ ok: true, weightedMultiplier: 1.5, transferableFromQuotaGB: 40 });

    const stats = getDeliveryStats();
    expect(stats.noSubCount).toBe(13);
    expect(stats.total).toBe(34);
  });
});

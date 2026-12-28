import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { brands, clients } from '../src/lib/data';
import { checkClientCompatibility, lookupBrandDelivery } from '../src/lib/compatibility/clients';

describe('TiZi Tools — 客户端兼容性与品牌交付测试（总控第35节）', () => {
  it('Windows + Clash Verge Rev 平台资料匹配', () => {
    const res = checkClientCompatibility(clients, {
      platform: 'Windows',
      architecture: 'x64',
      clientId: 'clash-verge-rev',
      brandDelivery: 'UNKNOWN',
    });
    expect('error' in res).toBe(false);
    if (!('error' in res)) {
      expect(res.platformSupported).toBe(true);
      expect(res.architectureSupported).toBe(true);
    }
  });

  it('Android + v2rayNG 平台资料匹配', () => {
    const res = checkClientCompatibility(clients, {
      platform: 'Android',
      architecture: 'arm64-v8a',
      clientId: 'v2rayng',
      brandDelivery: 'UNKNOWN',
    });
    expect('error' in res).toBe(false);
    if (!('error' in res)) {
      expect(res.platformSupported).toBe(true);
      expect(res.architectureSupported).toBe(true);
    }
  });

  it('Android + 仅桌面端软件（如 Surge Mac / Clash Verge Rev）不得虚构支持', () => {
    const res = checkClientCompatibility(clients, {
      platform: 'Android',
      architecture: 'arm64-v8a',
      clientId: 'clash-verge-rev',
      brandDelivery: 'UNKNOWN',
    });
    expect('error' in res).toBe(false);
    if (!('error' in res)) {
      expect(res.platformSupported).toBe(false);
      expect(res.overallGrade).toBe('NOT_SUPPORTED');
    }
  });

  it('品牌仅有专属客户端时不得自动显示支持第三方订阅', () => {
    const res = checkClientCompatibility(clients, {
      platform: 'Windows',
      architecture: 'x64',
      clientId: 'clash-verge-rev',
      brandDelivery: 'NO_SUBSCRIPTION_LINK_STATED',
    });
    expect('error' in res).toBe(false);
    if (!('error' in res)) {
      expect(res.deliveryCompatible).toBe('BLOCKED_EXCLUSIVE_APP');
      expect(res.overallGrade).toBe('PARTIAL_MATCH');
    }
  });

  it('R01 交付统计：13 / 34 = 38.24%，光年梯存在独立档案，未核验推广入口保持停用', () => {
    const delivery = lookupBrandDelivery(brands, '');
    expect(delivery.totalBrands).toBe(34);
    expect(delivery.explicitNoSubscriptionCount).toBe(13);
    expect(delivery.explicitNoSubscriptionRatioPercent).toBe(38.24);

    const gnt = brands.find((b) => b.brandId === 'guangnianti');
    expect(gnt).toBeDefined();
    expect(gnt?.name).toBe('光年梯');
    expect(gnt?.restoredInV1).toBe(true);

    const aff = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), 'private/commercial/affiliate-links.json'), 'utf8')
    );
    expect(aff.links.length).toBe(34);
    const improperlyEnabled = aff.links.filter((l: any) => l.enabled && !l.verifiedAt);
    expect(improperlyEnabled.length).toBe(0);
  });
});

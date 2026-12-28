import affiliatesJson from '../../private/commercial/affiliate-links.json';

interface AffiliateEntry {
  brandId: string;
  brandName: string;
  rawUrl: string;
  enabled: boolean;
  verifiedAt: string | null;
}

const entries = (affiliatesJson as { links: AffiliateEntry[] }).links;

export const AFFILIATE_DISCLOSURE = '含推广链接，通过链接注册可能为本站带来佣金。';

/**
 * Returns the exact verbatim registration URL for a brand ONLY when enabled & verifiedAt is present.
 * Commercial links NEVER affect calculators, objective plan sorting, or research statistics.
 */
export function getRegistrationUrl(brandId: string): string | null {
  const item = entries.find((e) => e.brandId === brandId);
  if (!item || !item.enabled || !item.verifiedAt) return null;
  return item.rawUrl;
}

export function getAllEnabledRegistrationUrls(): Record<string, string> {
  const map: Record<string, string> = {};
  for (const e of entries) {
    if (e.enabled && e.verifiedAt) {
      map[e.brandId] = e.rawUrl;
    }
  }
  return map;
}

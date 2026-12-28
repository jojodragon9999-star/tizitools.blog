import brandsJson from '../data/brands/brands.json';
import plansJson from '../data/plans/plans.json';
import couponsJson from '../data/coupons/coupons.json';
import clientsJson from '../data/clients/clients.json';
import evidenceJson from '../data/evidence/evidence.json';
import type { Brand, Plan, Coupon, Client } from '../data/schemas';

export const brands = brandsJson as Brand[];
export const plans = plansJson as Plan[];
export const coupons = couponsJson as Coupon[];
export const clients = clientsJson as Client[];
export const evidenceList = evidenceJson as Array<{
  evidenceId: string;
  sourceId: string;
  title: string;
  sourceType: string;
  observedAt: string;
  publicationPermission: string;
  notes: string;
}>;

export const PRIORITY_BRAND_ORDER = ['kexinyun', 'muguang', 'weifeng', 'feimao', 'dalaoyun'];

export function getPriorityBrands(): Brand[] {
  return PRIORITY_BRAND_ORDER.map((id) => brands.find((b) => b.brandId === id)).filter(Boolean) as Brand[];
}

export function getBrandBySlug(slug: string): Brand | undefined {
  return brands.find((b) => b.slug === slug || b.brandId === slug);
}

export function getPlansByBrand(brandId: string): Plan[] {
  return plans.filter((p) => p.brandId === brandId);
}

export function getCouponsByBrand(brandId: string): Coupon[] {
  return coupons.filter((c) => c.brandId === brandId);
}

export function getClientBySlug(slug: string): Client | undefined {
  return clients.find((c) => c.slug === slug || c.clientId === slug);
}

export function getDeliveryStats() {
  const total = brands.length;
  const noSubBrands = brands.filter((b) => b.explicitNoSubscriptionLink);
  const ratio = Math.round((noSubBrands.length / total) * 10000) / 100;
  return {
    total,
    noSubCount: noSubBrands.length,
    otherCount: total - noSubBrands.length,
    ratioPercent: ratio,
    noSubBrands,
  };
}

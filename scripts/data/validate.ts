import fs from 'node:fs';
import path from 'node:path';
import { BrandSchema, PlanSchema, CouponSchema, ClientSchema } from '../../src/data/schemas';

const ROOT = process.cwd();
const brands = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/brands/brands.json'), 'utf8'));
const plans = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/plans/plans.json'), 'utf8'));
const coupons = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/coupons/coupons.json'), 'utf8'));
const clients = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/clients/clients.json'), 'utf8'));
const affiliates = JSON.parse(fs.readFileSync(path.join(ROOT, 'private/commercial/affiliate-links.json'), 'utf8'));

let errors = 0;

// 1. Validate Zod schemas
for (const b of brands) {
  const r = BrandSchema.safeParse(b);
  if (!r.success) { console.error('Brand schema error:', b.brandId, r.error.flatten()); errors++; }
}
for (const p of plans) {
  const r = PlanSchema.safeParse(p);
  if (!r.success) { console.error('Plan schema error:', p.planId, r.error.flatten()); errors++; }
}
for (const c of coupons) {
  const r = CouponSchema.safeParse(c);
  if (!r.success) { console.error('Coupon schema error:', c.couponId, r.error.flatten()); errors++; }
}
for (const cl of clients) {
  const r = ClientSchema.safeParse(cl);
  if (!r.success) { console.error('Client schema error:', cl.clientId, r.error.flatten()); errors++; }
}

// 2. Domain invariants
if (brands.length !== 34) { console.error(`Expected 34 brands, got ${brands.length}`); errors++; }
if (new Set(brands.map((b: any) => b.brandId)).size !== 34) { console.error('Duplicate brandId found'); errors++; }
if (!brands.some((b: any) => b.brandId === 'guangnianti')) { console.error('Restored brand guangnianti missing'); errors++; }
if (clients.length !== 28) { console.error(`Expected 28 clients, got ${clients.length}`); errors++; }
if (affiliates.links.length !== 34) { console.error(`Expected 34 affiliate links, got ${affiliates.links.length}`); errors++; }

// Check no affiliate link enabled without verification
const improperlyEnabled = affiliates.links.filter((l: any) => l.enabled && !l.verifiedAt);
if (improperlyEnabled.length > 0) { console.error('Unverified affiliate links enabled:', improperlyEnabled); errors++; }

// Check one-time plans have null monthlyEquivalent
const badOneTime = plans.filter((p: any) => p.billingPeriod === 'one_time' && p.monthlyEquivalent !== null);
if (badOneTime.length > 0) { console.error('One-time plan has monthlyEquivalent:', badOneTime); errors++; }

// Check R01 count = 13/34
const noSubCount = brands.filter((b: any) => b.explicitNoSubscriptionLink).length;
if (noSubCount !== 13) { console.error(`Expected 13 explicit no-sub brands, got ${noSubCount}`); errors++; }

if (errors > 0) {
  console.error(`data:validate FAILED with ${errors} error(s).`);
  process.exit(1);
}

console.log(`data:validate PASSED: 34 brands, ${plans.length} plans, ${coupons.length} coupon clues, 28 clients, 34 private affiliate configs (all verified-gated).`);

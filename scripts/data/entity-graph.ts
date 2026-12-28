import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const brands = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/brands/brands.json'), 'utf8'));
const plans = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/plans/plans.json'), 'utf8'));
const coupons = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/coupons/coupons.json'), 'utf8'));
const clients = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/clients/clients.json'), 'utf8'));

const nodes: Array<{ id: string; type: string; label: string; canonicalURL?: string }> = [];
const edges: Array<{ from: string; to: string; relation: string; certainty: 'EXPLICIT' | 'CANDIDATE' | 'CONFLICT'; source: string }> = [];

for (const b of brands) {
  nodes.push({ id: `brand:${b.brandId}`, type: 'Brand', label: b.name, canonicalURL: `/brands/${b.slug}/` });
  edges.push({
    from: `brand:${b.brandId}`,
    to: `delivery:${b.deliveryStatus}`,
    relation: 'HAS_DELIVERY_METHOD',
    certainty: b.deliveryStatus === 'THIRD_PARTY_MENTIONED_CONFLICT' ? 'CONFLICT' : 'EXPLICIT',
    source: b.evidenceIds[0] || 'EV-BRANDS-V22',
  });
}

for (const p of plans) {
  nodes.push({ id: `plan:${p.planId}`, type: 'Plan', label: p.planName });
  edges.push({
    from: `brand:${p.brandId}`,
    to: `plan:${p.planId}`,
    relation: 'OFFERS_PLAN',
    certainty: p.verificationStatus === 'CONFLICT' ? 'CONFLICT' : 'CANDIDATE',
    source: p.evidenceIds[0] || 'EV-BRANDS-V22',
  });
}

for (const cp of coupons) {
  nodes.push({ id: `coupon:${cp.couponId}`, type: 'CouponClue', label: cp.code });
  edges.push({
    from: `brand:${cp.brandId}`,
    to: `coupon:${cp.couponId}`,
    relation: 'HAS_COUPON_CLUE',
    certainty: cp.status === 'CONFLICT' ? 'CONFLICT' : 'CANDIDATE',
    source: cp.source,
  });
}

for (const cl of clients) {
  nodes.push({ id: `client:${cl.clientId}`, type: 'Client', label: cl.name, canonicalURL: `/clients/${cl.slug}/` });
  for (const os of cl.supportedPlatforms) {
    edges.push({ from: `client:${cl.clientId}`, to: `os:${os}`, relation: 'SUPPORTS_OS', certainty: 'CANDIDATE', source: 'EV-CLIENTS-V20' });
  }
  for (const arch of cl.architectures) {
    edges.push({ from: `client:${cl.clientId}`, to: `arch:${arch}`, relation: 'SUPPORTS_ARCH', certainty: 'CANDIDATE', source: 'EV-CLIENTS-V20' });
  }
  for (const core of cl.core) {
    edges.push({ from: `client:${cl.clientId}`, to: `core:${core}`, relation: 'USES_CORE', certainty: 'EXPLICIT', source: 'EV-CLIENTS-V20' });
  }
}

const graph = {
  generatedAt: new Date().toISOString(),
  nodeCount: nodes.length,
  edgeCount: edges.length,
  nodes,
  edges,
};

fs.writeFileSync(path.join(ROOT, 'ENTITY-GRAPH.json'), JSON.stringify(graph, null, 2), 'utf8');
console.log(`entities:graph DONE: ${nodes.length} nodes, ${edges.length} edges -> ENTITY-GRAPH.json`);

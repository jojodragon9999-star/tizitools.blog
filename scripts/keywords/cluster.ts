import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const lines = fs.readFileSync(path.join(ROOT, 'KEYWORD-MASTER.csv'), 'utf8').trim().split('\n').slice(1);
const clusters = new Map<string, { clusterId: string; canonicalURL: string; intent: string; count: number; samples: string[] }>();

for (const line of lines) {
  const cols = line.split(',');
  const rawQuery = cols[1];
  const intent = cols[7];
  const clusterId = cols[8];
  const url = cols[9];
  const cur = clusters.get(clusterId);
  if (cur) {
    cur.count++;
    if (cur.samples.length < 5) cur.samples.push(rawQuery);
  } else {
    clusters.set(clusterId, { clusterId, canonicalURL: url, intent, count: 1, samples: [rawQuery] });
  }
}

const out = {
  generatedAt: new Date().toISOString(),
  totalKeywords: lines.length,
  totalClusters: clusters.size,
  clusters: Array.from(clusters.values()).sort((a, b) => b.count - a.count),
};

fs.writeFileSync(path.join(ROOT, 'TOPIC-CLUSTERS.json'), JSON.stringify(out, null, 2), 'utf8');
console.log(`keywords:cluster DONE: ${out.totalClusters} clusters across ${out.totalKeywords} keywords -> TOPIC-CLUSTERS.json`);

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const lines = fs.readFileSync(path.join(ROOT, 'KEYWORD-MASTER.csv'), 'utf8').trim().split('\n').slice(1);
const clusters = JSON.parse(fs.readFileSync(path.join(ROOT, 'TOPIC-CLUSTERS.json'), 'utf8'));

const seen = new Set<string>();
let duplicates = 0;
for (const line of lines) {
  const norm = line.split(',')[2];
  if (seen.has(norm)) duplicates++;
  seen.add(norm);
}

const gapRows = [
  'gapId,topic,recommendedURL,priority,reason',
  'GAP-01,Windows ARM64 专属客户端实测兼容,/clients/windows/arm64/,P2,待实机核验后升级为独立深度专题',
  'GAP-02,macOS Apple Silicon 原生客户端实测,/clients/macos/apple-silicon/,P2,待实机核验后升级为独立深度专题',
  'GAP-03,R06 28天真实网络延迟与晚高峰观测,/research/network-performance/,P1,需自有或获授权实测环境，当前 BLOCKED/NOT_RUN',
  'GAP-04,AI 短剧素材上传与云协作大文件传输网络需求,/ai/network-requirements/,P2,结合大流量套餐与上传计费规则在下一轮扩展',
];
fs.writeFileSync(path.join(ROOT, 'CONTENT-GAP-REPORT.csv'), gapRows.join('\n'), 'utf8');

if (duplicates > 0) {
  console.error(`keywords:audit FAILED: ${duplicates} duplicate normalized queries`);
  process.exit(1);
}
if (lines.length < 3000) {
  console.warn(`keywords:audit notice: ${lines.length} keywords (target base stage 5000+)`);
}
console.log(`keywords:audit PASSED: ${lines.length} unique keywords, ${clusters.totalClusters} clusters, 0 duplicates, real GSC/Bing metrics=null (unconnected).`);

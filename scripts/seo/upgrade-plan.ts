import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const pillarsPath = path.join(ROOT, 'PILLAR-MANIFEST.json');
const pillars = fs.existsSync(pillarsPath) ? JSON.parse(fs.readFileSync(pillarsPath, 'utf8')).pillars : [];

const header = 'priority,pageId,canonicalURL,currentGrade,action,reason';
const rows: string[] = [header];

for (const p of pillars) {
  if (p.depthGateStatus !== 'PASS') {
    rows.push(`P0,${p.pageId},${p.url},${p.grade},EXPAND_BODY,当前有效汉字 ${p.actualHanChars} 低于承诺 ${p.committed}（差 ${p.shortfall}）`);
  }
}
rows.push('P1,R06,/research/network-performance/,T,PREPARE_MEASUREMENT,待获取自有或授权测试订阅后启动28天真实网络观测');
rows.push('P2,CL-WIN-ARM64,/clients/windows/arm64/,A,CREATE_DEEP_SUBPAGE,ARM64架构兼容性独立搜索意图扩展');
rows.push('P2,CL-MAC-ARM64,/clients/macos/apple-silicon/,A,CREATE_DEEP_SUBPAGE,Apple Silicon 原生客户端选型专题');

fs.writeFileSync(path.join(ROOT, 'PAGE-UPGRADE-QUEUE.csv'), rows.join('\n'), 'utf8');
console.log(`pages:upgrade-plan DONE: ${rows.length - 1} upgrade queue items written -> PAGE-UPGRADE-QUEUE.csv`);

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = process.cwd();
const run = (cmd: string) => spawnSync(cmd, { shell: true, stdio: 'inherit' });

run('npm run data:validate');
run('npm run research:recalculate');
run('npm run keywords:discover');
run('npm run keywords:cluster');
run('npm run keywords:audit');
run('npm run pages:matrix');
run('npm run pages:upgrade-plan');

const searchDataStatus = {
  updatedAt: new Date().toISOString(),
  googleSearchConsole: 'NOT_CONNECTED_TEMPLATE_READY',
  bingWebmasterTools: 'NOT_CONNECTED_TEMPLATE_READY',
  templatePath: 'private/keywords/search-console-template.csv',
  note: '无真实外部权限时不虚构曝光、点击或排名数据。',
};
fs.writeFileSync(path.join(ROOT, 'SEARCH-DATA-STATUS.json'), JSON.stringify(searchDataStatus, null, 2), 'utf8');

const report = `# SEARCH-GROWTH-REPORT.md — 每周主动搜索增长维护报告

- **生成时间**：${new Date().toISOString()}
- **Google Search Console**：未接入（已备好标准 CSV 模板 \`private/keywords/search-console-template.csv\`）
- **Bing Webmaster Tools**：未接入
- **当前动作**：完成结构化数据校验、研究复算、关键词发现与聚类、页面矩阵与动态升级队列刷新。不自动发布内容，不自动提交搜索引擎。
`;
fs.writeFileSync(path.join(ROOT, 'SEARCH-GROWTH-REPORT.md'), report, 'utf8');
console.log('growth:weekly DONE.');

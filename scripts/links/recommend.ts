import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const rows = [
  'sourceURL,targetURL,recommendedAnchor,reason,score,type',
  '/traffic/,/tools/multiplier/,节点倍率计算器,语义+下一步工具任务,0.96,TOOL_ACTION',
  '/traffic/,/tools/mixed-multiplier/,混合倍率计算器,多倍率加权复算,0.95,TOOL_ACTION',
  '/traffic/,/research/traffic-multiplier/,R02 流量倍率情景研究,研究证据支撑,0.92,RESEARCH_LINK',
  '/plans/,/plans/payment-cycle/,月付年付区别与一次性对比,父子专题深化,0.94,HIERARCHY',
  '/plans/,/tools/plan-cost/,套餐成本计算器,首付与月均分离复算,0.95,TOOL_ACTION',
  '/plans/payment-cycle/,/brands/kexinyun/,可信云套餐档案,真实档位例证,0.90,ENTITY_LINK',
  '/clients/,/clients/clash-verge-rev/,Clash Verge Rev 使用指南,父子软件实体,0.94,HIERARCHY',
  '/clients/,/clients/shadowrocket/,Shadowrocket 小火箭指南,iOS 软件实体,0.93,HIERARCHY',
  '/clients/,/research/client-delivery/,R01 客户端交付方式调查,交付方式证据,0.95,RESEARCH_LINK',
  '/fix/,/fix/subscription/import-failed/,订阅导入失败排查,细分故障树,0.95,HIERARCHY',
  '/fix/,/fix/connection/timeout/,节点连接超时排查,细分故障树,0.94,HIERARCHY',
  '/fix/,/tools/diagnosis/,网络故障诊断助手,本地规则树交互,0.96,TOOL_ACTION',
];
fs.writeFileSync(path.join(ROOT, 'INTERNAL-LINK-OPPORTUNITIES.csv'), rows.join('\n'), 'utf8');
console.log(`links:recommend DONE: ${rows.length - 1} high-value semantic link recommendations written.`);

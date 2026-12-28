import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const rows = [
  'pageId,canonicalURL,originalContribution,evidenceIds',
  'PIL-01,/recommend/,多设备多系统透明决策树与商业顺位分离框架,EV-BRANDS-V22|EV-CLIENTS-V20',
  'PIL-02,/airports/,34家授权品牌结构化评估与缺失/冲突透明清单,EV-BRANDS-V22',
  'PIL-03,/traffic/,GB/GiB差异+混合倍率加权公式+异常扣量复算模型,EV-BRANDS-V22',
  'PIL-04,/plans/,首付实付与月均折算分离+3组可复算现金流案例,EV-KEXINYUN-01|EV-BRANDS-V22',
  'PIL-05,/clients/,6大平台×28款客户端兼容矩阵与交付方式分层,EV-CLIENTS-V20|EV-BRANDS-V22',
  'PIL-06,/clash/,Clash至Mihomo技术演进+系统代理与TUN权限边界,EV-CLIENTS-V20',
  'PIL-07,/fix/,6大真实故障分层诊断树与安全恢复边界,EV-CLIENTS-V20|EV-BRANDS-V22',
  'PIL-08,/plans/payment-cycle/,96元年付vs25元月付盈亏平衡与一次性包沉没成本研究,EV-KEXINYUN-01|EV-BRANDS-V22',
  'PIL-09,/clients/clash-verge-rev/,Clash Verge Rev官方渠道核对+x64/ARM64架构指南,EV-CLIENTS-V20',
  'PIL-10,/clients/shadowrocket/,Shadowrocket授权费与服务费分离+无订阅链接限制说明,EV-CLIENTS-V20|EV-BRANDS-V22',
  'PIL-11,/brands/kexinyun/,可信云6档套餐拆解+4项资料冲突透明披露,EV-KEXINYUN-01',
  'PIL-12,/research/client-delivery/,R01实证统计：34家品牌中13家(38.24%)明确不提供订阅链接,EV-BRANDS-V22',
];
fs.writeFileSync(path.join(ROOT, 'ORIGINAL-CONTRIBUTIONS.csv'), rows.join('\n'), 'utf8');
console.log(`content:contributions DONE: ${rows.length - 1} flagship original contributions recorded.`);

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type { Brand, Plan, Coupon, Client } from '../../src/data/schemas';

const ROOT = process.cwd();
const SOURCE_DIR = 'c:\\Users\\USER\\Desktop\\机场文件';
const OBSERVED_AT = '2026-12-28';
const IMPORTED_AT = new Date().toISOString();

function ensureDir(dir: string) {
  fs.mkdirSync(dir, { recursive: true });
}

function sha256File(filePath: string): string {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

// 1. Scan & hash authorized source files
const expectedSources = [
  { sourceId: 'SRC-KEXINYUN-V1', filename: '主推可信云品牌信息.txt', version: 'V1.0', type: 'BRAND_CLAIM', scope: '可信云重点品牌资料', permission: 'INTERNAL_SOURCE_SANITIZED_FACTS_ONLY' },
  { sourceId: 'SRC-BRANDS-V2.2', filename: '推广机场品牌清单 SEOGEOAEO 全品牌增强版 V2.2.txt', version: 'V2.2', type: 'USER_PROVIDED', scope: '34家品牌资料与套餐价格线索', permission: 'INTERNAL_SOURCE_SANITIZED_FACTS_ONLY' },
  { sourceId: 'SRC-MATRIX-V3.1', filename: '通用全站内容矩阵生产系统_V3.1.txt', version: 'V3.1', type: 'EDITORIAL', scope: '全站内容矩阵参考', permission: 'INTERNAL_ONLY' },
  { sourceId: 'SRC-CHARTS-V2.0', filename: '机场品牌图表样式 (6).txt', version: 'V2.0', type: 'EDITORIAL', scope: '图表与动态雷达图规范', permission: 'INTERNAL_ONLY' },
  { sourceId: 'SRC-CLIENTS-V2.0', filename: '通用机场代理客户端大全与SEO_GEO_AEO知识库_V2_0.txt', version: 'V2.0', type: 'USER_PROVIDED', scope: '六大平台28款客户端知识库', permission: 'INTERNAL_SOURCE_SANITIZED_FACTS_ONLY' },
  { sourceId: 'SRC-AI-TOOLS-V1.0', filename: '通用AI工具大全与SEO_GEO_AEO知识库_V1.0.txt', version: 'V1.0', type: 'USER_PROVIDED', scope: 'AI工具与网络需求参考', permission: 'INTERNAL_ONLY' },
  { sourceId: 'SRC-FREE-RES-V1.0', filename: '通用免费资源分享大全与SEO_GEO_AEO知识库_V1.0.txt', version: 'V1.0', type: 'USER_PROVIDED', scope: '免费资源参考', permission: 'INTERNAL_ONLY' },
  { sourceId: 'SRC-AI-DRAMA-V1.0', filename: '通用AI短剧与AI漫剧制作大全及SEO_GEO_AEO知识库_V1_0.txt', version: 'V1.0', type: 'USER_PROVIDED', scope: 'AI短剧与传输素材参考（不建独立短剧门户）', permission: 'INTERNAL_ONLY' },
  { sourceId: 'SRC-SOFTWARE-V1.0', filename: '通用软件工具与实用教程大全及SEO_GEO_AEO知识库_V1_0.txt', version: 'V1.0', type: 'USER_PROVIDED', scope: '软件工具与实用教程参考', permission: 'INTERNAL_ONLY' },
];

const sourceRegistry = expectedSources.map((s) => {
  const fullPath = path.join(SOURCE_DIR, s.filename);
  const exists = fs.existsSync(fullPath);
  const stat = exists ? fs.statSync(fullPath) : null;
  return {
    sourceId: s.sourceId,
    originalName: s.filename,
    exists,
    bytes: stat ? stat.size : null,
    contentHash: exists ? sha256File(fullPath) : null,
    version: s.version,
    sourceType: s.type,
    sourceDate: stat ? stat.mtime.toISOString().slice(0, 10) : null,
    importedAt: IMPORTED_AT,
    readScope: exists ? 'FULL_FILE_VERIFIED' : 'MISSING_FALLBACK_TO_DIRECTIVE',
    applicableScope: s.scope,
    publicationPermission: s.permission,
    evidenceQuality: exists ? 'PRIMARY_USER_PROVIDED' : 'DIRECTIVE_BUILTIN',
    status: exists ? 'INGESTED' : 'MISSING',
  };
});

// 2. Define 34 authorized brands (preserving exact names, priority order, restored 光年梯, and R01 delivery facts)
const NO_SUB_BRAND_IDS = new Set([
  'firefly', 'weifeng', 'wuyou', 'shanyue', 'lingmao', 'feimao', 'weitu',
  'u1s1', 'sogo', 'xingdaomeng', 'muguang', 'yinxingren', 'dalaoyun',
]);

interface BrandSeed {
  brandId: string;
  name: string;
  aliases?: string[];
  priorityRank?: number | null;
  foundedYear?: number | null;
  lineType?: string | null;
  protocol?: string | null;
  multiplier?: string | null;
  speed?: string | null;
  ipType?: string | null;
  deviceLimit?: string | null;
  concurrencyLimit?: string | null;
  nodeCount?: string | null;
  regions?: string[];
  clientDeliveryRaw?: string | null;
  paymentMethods?: string[];
  refundPolicy?: string | null;
  hasCompletePlanTable?: boolean;
  eligibleForLowestPrice?: boolean;
  restoredInV1?: boolean;
  notes?: string[];
  plansRaw: string;
}

const BRAND_SEEDS: BrandSeed[] = [
  {
    brandId: 'kexinyun', name: '可信云', aliases: ['KeXinYun', 'Kosing'], priorityRank: 1, foundedYear: 2024,
    lineType: '全 IEPL 专线（另有一处介绍提及部分套餐含 IPLC，已登记冲突）',
    protocol: '截图未明确（介绍文字提及 VLESS，已登记冲突）',
    multiplier: '全节点 x1（品牌声明）',
    speed: '标称单节点峰值最高 2.5Gbps，晚高峰不降速（品牌声明，非本站实测）',
    ipType: '原生 IP（品牌声明）',
    deviceLimit: '不限设备（品牌声明）',
    concurrencyLimit: '多设备同时在线（具体并发上限待复核）',
    nodeCount: '标称 60+ 节点（已列地区合计 57 个：香港20/台湾5/日本10/新加坡10/美国10/马来西亚2，已登记范围差异）',
    regions: ['香港', '台湾', '日本', '新加坡', '美国', '马来西亚'],
    clientDeliveryRaw: '截图写自研客户端；介绍文字另提及第三方订阅支持（格式与适用套餐未完整确认，已登记冲突）',
    paymentMethods: ['支付宝', '微信', 'USDT'],
    refundPolicy: null,
    notes: ['本站固定第一推荐展示位（属于展示策略，不代表客观性能或评分第一）', '元旦优惠码 kexin888 折扣比例与有效期未完整确认；轻量不限时包明确不参与活动'],
    plansRaw: 'Y96/60|年费小礼包 M25/150|基础版 Basic M50/300|标准版 Standard M100/600|专业版 Pro M200/1.5T|旗舰版 Ultimate O50/50|轻量不限时包',
  },
  {
    brandId: 'muguang', name: '暮光加速', aliases: ['Twilight'], priorityRank: 2,
    lineType: '专线线路（资料描述，待复核具体类型）', protocol: null, multiplier: null, speed: '官方描述高速稳定',
    ipType: '原生 IP（品牌声明）', deviceLimit: '专属客户端使用（并发数未明确）', nodeCount: null,
    regions: ['香港', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '专属客户端，下载登录即用；资料明确写有不提供订阅链接',
    notes: ['本站优先展示第 2 位', '年付档流量约 70GB/月 需复核精确额度'],
    plansRaw: 'M20/120 M40/240 M100/700 M180/1500 Y109/约70? O219/150 O529/400 O959/800 D月600/500',
  },
  {
    brandId: 'weifeng', name: '微风网络', aliases: ['BreezeNet'], priorityRank: 3,
    lineType: 'IEPL 专线', protocol: 'VLESS', multiplier: null, speed: null,
    ipType: '多地原生 IP 节点（品牌声明）', deviceLimit: '专属客户端使用（并发数量未明确）', nodeCount: null,
    regions: ['香港', '新加坡', '日本', '美国'],
    clientDeliveryRaw: '专属客户端，下载登录即用；截图明确称不提供订阅链接',
    notes: ['本站优先展示第 3 位'],
    plansRaw: 'Y137/100|清风 Breeze M27/200|乘风 Riding M57/500|破风 Breaking M127/1200|御风 Mastery O200/270|信风不限时 O370/570|长风不限时',
  },
  {
    brandId: 'feimao', name: '飞猫云', aliases: ['FlyCat'], priorityRank: 4,
    lineType: '专线中转（资料描述）', protocol: null, multiplier: null, speed: '官方描述高速节点',
    ipType: '原生 IP（品牌声明）', deviceLimit: '专属客户端使用', nodeCount: null,
    regions: ['香港', '台湾', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '专属客户端，下载登录即用；资料明确写有不提供订阅链接',
    notes: ['本站优先展示第 4 位', '含企业定制档 D月550/500，与个人套餐分离统计'],
    plansRaw: 'Y84/50 M25/150 M45/300 M85/600 M150/1000 O680/1000 D月550/500',
  },
  {
    brandId: 'dalaoyun', name: '大佬云', aliases: ['DaLaoYun'], priorityRank: 5,
    lineType: '专线线路（资料简述）', protocol: null, multiplier: null, speed: null,
    ipType: null, deviceLimit: '专属客户端使用', nodeCount: null,
    regions: ['香港', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '专属客户端；资料明确写有不提供订阅链接',
    hasCompletePlanTable: false, eligibleForLowestPrice: false,
    notes: ['本站优先展示第 5 位', '资料仅有起步描述（约月付 ¥19.99 / 150GB），不具备完整套餐表，不纳入精确最低价比较'],
    plansRaw: 'M19.99?/150|起步参考档（资料不完整）',
  },
  {
    brandId: 'firefly', name: 'Firefly', aliases: ['萤火虫'],
    lineType: 'IPLC 专线', protocol: null, multiplier: null, speed: '官方描述全节点不限速',
    ipType: '原生 IP（品牌声明）', deviceLimit: '不限客户端及设备数量（品牌声明）',
    regions: ['香港', '新加坡', '日本', '美国'],
    clientDeliveryRaw: '专属客户端，下载登录即用；截图称不提供订阅链接',
    plansRaw: 'Y96/60|Firefly 年付版 M25/150|Firefly Lite M45/300|Firefly Plus M85/600|Firefly Blaze M150/1000|Firefly Nova O100/100|Firefly 不限时',
  },
  {
    brandId: 'wuyou', name: '无忧链接', aliases: ['WorryFree'],
    lineType: '截图未明确（需核实是否为专线或中转）', protocol: null, multiplier: '官方描述全线节点无倍率', speed: '官方描述不限速',
    ipType: null, deviceLimit: '官方描述不限设备数量',
    regions: ['香港', '新加坡', '日本', '美国'],
    clientDeliveryRaw: '专属客户端，下载登录即用；截图称不提供订阅链接',
    notes: ['随心链接（疑似 ¥61）与忘忧链接（疑似 ¥77）截图价格识别不清，不得作为精确价格参与比较'],
    plansRaw: 'Y79/40|MINI链接 M19/100|舒心链接 M33/200|省心链接 M61?/500|随心链接 M77?/1000|忘忧链接 O108/100|100G永久不限时 O298/300|300G永久不限时',
  },
  {
    brandId: 'shanyue', name: '闪跃', aliases: ['FlashLeap'],
    lineType: '纯 IPLC 专线', protocol: null, multiplier: null, speed: '官方描述晚高峰稳定、全节点不限速',
    ipType: '原生 IP（品牌声明）', deviceLimit: '专属客户端使用（并发数量未明确）',
    regions: ['香港', '日本', '美国'],
    clientDeliveryRaw: '专属客户端，下载登录即用；不提供订阅链接',
    plansRaw: 'Y96/60|闪跃年付版 M24/150|闪动 Flicken M44/300|跃跃 Leap M84/600|闪跃 Teleport M134/1000|跃迁 Warp',
  },
  {
    brandId: 'lingmao', name: '灵猫网络', aliases: ['灵猫', 'Civet'],
    lineType: '中转优化线路（截图描述）', protocol: null, multiplier: '官方描述 1 倍', speed: '官方描述不限速',
    ipType: null, deviceLimit: '官方描述不限设备',
    regions: ['香港', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '专属客户端；资料明确写有不提供订阅链接',
    plansRaw: 'Y85/45 Y195/150 Y295/300 Q125/300 M25/150 M45/300',
  },
  {
    brandId: 'kuajie', name: '跨界云', aliases: ['KuaJie'],
    lineType: '专线中转（资料描述）', protocol: null, multiplier: null, speed: null,
    regions: ['香港', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '资料未明确是否提供第三方订阅链接（待核实）',
    plansRaw: 'Y96/60 M20/120 M40/330 M90/830 M130/1.5T',
  },
  {
    brandId: 'weitu', name: '唯兔云', aliases: ['V2Yun', 'Rabbit'],
    lineType: '专线中转（资料描述）', protocol: null, multiplier: null, speed: null,
    regions: ['香港', '台湾', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '专属客户端；资料明确写有不提供订阅链接',
    notes: ['部分档位（如年付 ¥79.90 / ¥120 等）属于限量或节假日条件，购买前须核实当期库存与条件'],
    plansRaw: 'Y120/15|限量年付档 Y79.90/45|节假日限量年付 M14.90/100 M19.90/150 M29.90/200 M59.90/500 M119.90/1000 O100/100 O160/200 O340/500',
  },
  {
    brandId: 'u1s1', name: 'U1S1', aliases: ['有一说一'],
    lineType: '专线节点（资料描述）', protocol: null, multiplier: null, speed: null,
    regions: ['香港', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '专属客户端；资料明确写有不提供订阅链接',
    plansRaw: 'Y96/60 M20/120 M40/300 M100/700 M180/1500',
  },
  {
    brandId: 'guangsu', name: '光速云', aliases: ['GSY'],
    lineType: '专线中转（资料描述）', protocol: null, multiplier: null, speed: null,
    regions: ['香港', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '资料未明确是否提供第三方订阅链接（待核实）',
    plansRaw: 'Y99/59 M23/138 M34/220 M68/450 M130/900 O680/1000 D月680/500',
  },
  {
    brandId: 'sogo', name: 'Sogo云', aliases: ['SogoYun'],
    lineType: '专线线路（资料描述）', protocol: null, multiplier: null, speed: null,
    regions: ['香港', '台湾', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '专属客户端；资料明确写有不提供订阅链接',
    notes: ['月付 ¥150 档 1.1T 额度带问号，需复核精确额度'],
    plansRaw: 'Y98/60 M25/150 M45/350 M80/550 M150/1.1T? O120/120 O220/250 O450/500 O850/1T',
  },
  {
    brandId: 'xingdaomeng', name: '星岛梦', aliases: ['XingDaoMeng'],
    lineType: '专线线路（资料描述）', protocol: null, multiplier: null, speed: null,
    regions: ['香港', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '专属客户端；资料明确写有不提供订阅链接',
    plansRaw: 'Y96/60 M25/150 M50/300 M70/500 M130/1000 O100/100 O300/300 O600/1000',
  },
  {
    brandId: 'ermao', name: '二猫云', aliases: ['2MaoYun'],
    lineType: '中转/专线（资料未完全区分）', protocol: null, multiplier: null, speed: null,
    regions: ['香港', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '资料未明确是否提供第三方订阅链接（待核实）',
    plansRaw: 'O99/100 Y89/60 M20/130 M40/230',
  },
  {
    brandId: 'yifan', name: '一翻云', aliases: ['1FlYun'],
    lineType: '专线线路（资料描述）', protocol: null, multiplier: null, speed: null,
    regions: ['香港', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '资料未明确是否提供第三方订阅链接（待核实）',
    notes: ['月付 ¥95 档约 1.2T 额度带问号，需复核'],
    plansRaw: 'Y98/60 M20/150 M35/350 M55/600 M95/约1.2T?',
  },
  {
    brandId: 'quanqiu', name: '全球云', aliases: ['GCVip'],
    lineType: '专线线路（资料描述）', protocol: null, multiplier: null, speed: null,
    regions: ['香港', '台湾', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '资料未明确是否提供第三方订阅链接（待核实）',
    plansRaw: 'O100/100 O360/400 O700/800 Y99/59 M20/120 M40/300 M100/700 M180/1500 D月680/500',
  },
  {
    brandId: 'yinxingren', name: '隐形人', aliases: ['Invisible'],
    lineType: '专线线路（资料描述）', protocol: null, multiplier: null, speed: null,
    regions: ['香港', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '专属客户端；资料明确写有不提供订阅链接',
    plansRaw: 'Y109/80 M24/144 M48/360 M105/750 M185/1.6T D月680/500 O229/160 O549/420 O1199/1T',
  },
  {
    brandId: 'kuaili', name: '快狸', aliases: ['KuaiLi'],
    lineType: '中转/专线（待核实）', protocol: null, multiplier: null, speed: null,
    regions: ['香港', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '资料未明确是否提供第三方订阅链接（待核实）',
    plansRaw: 'M15/66 M22/150 M35/300 M130/1000 O99/100 Y120/66',
  },
  {
    brandId: 'liulian', name: '榴莲云', aliases: ['LiuLianYun'],
    lineType: '中转/专线（待核实）', protocol: null, multiplier: null, speed: null,
    regions: ['香港', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '资料未明确是否提供第三方订阅链接（待核实）',
    notes: ['月付 ¥100 档约 1000GB 需复核'],
    plansRaw: 'Y96/60 M24/140 M40/260 M60/420 M100/约1000? O99/100 O498/500',
  },
  {
    brandId: 'shandianshu', name: '闪电鼠', aliases: ['ShanDianShu'],
    lineType: '专线中转（资料描述）', protocol: null, multiplier: null, speed: null,
    regions: ['香港', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '资料未明确是否提供第三方订阅链接（待核实）',
    plansRaw: 'Y96/60 M19.88/100 M24.88/150 M38.88/250 M68.88/500 O198/200 O468/500',
  },
  {
    brandId: 'huanqiuti', name: '环球梯', aliases: ['HuanQiuTi'],
    lineType: '专线线路（资料描述）', protocol: null, multiplier: null, speed: null,
    regions: ['香港', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '资料未明确是否提供第三方订阅链接（待核实）',
    notes: ['一次性 ¥86 档约 80GB 需复核'],
    plansRaw: 'Y96/60 M19/120 M39/240 M52/420 M69/600 M128/1200 O86/约80? O299/400 O458/650',
  },
  {
    brandId: 'shenxing', name: '神行', aliases: ['ShenXing'],
    lineType: '专线线路（资料描述）', protocol: null, multiplier: null, speed: null,
    regions: ['香港', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '资料未明确是否提供第三方订阅链接（待核实）',
    notes: ['优惠码线索 yjx888 与云界线相同，需分别核实品牌归属与适用条件', '月付 ¥99 档约 1000GB 需复核'],
    plansRaw: 'M19.88/100 M24.88/150 M38.88/300 M68.88/666 M99/约1000? Y96/60',
  },
  {
    brandId: 'yunjiexian', name: '云界线', aliases: ['YunJieXian'],
    lineType: '专线线路（资料描述）', protocol: null, multiplier: null, speed: null,
    regions: ['香港', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '资料未明确是否提供第三方订阅链接（待核实）',
    notes: ['优惠码线索 yjx888 与神行相同，需分别核实', '月付 ¥38.88 档约 300GB 需复核'],
    plansRaw: 'Y96/60 M19.88/100 M24.88/150 M38.88/约300? M68.88/520 O48.88/50 O98.88/100 O199/200 O499/400 O899/800 D月680/500',
  },
  {
    brandId: 'yuzhou', name: '宇宙云', aliases: ['YuZouCloud'],
    lineType: '专线线路（资料描述）', protocol: null, multiplier: null, speed: null,
    regions: ['香港', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '资料未明确是否提供第三方订阅链接（待核实）',
    plansRaw: 'Y96/60 M25/160 M50/300 M100/700 M200/1500 O110/120 O220/240 D一次600/定制',
  },
  {
    brandId: 'feiv', name: '飞V', aliases: ['FlyV'],
    lineType: '专线线路（资料描述）', protocol: null, multiplier: null, speed: null,
    regions: ['香港', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '资料未明确是否提供第三方订阅链接（待核实）',
    plansRaw: 'Y99/65 M25/150 M50/380 M110/800 M190/1.8T O189/130 O479/380 O799/600 D月680/500',
  },
  {
    brandId: 'tiziyun', name: '梯子云', aliases: ['LadderCloud'],
    lineType: '专线线路（资料描述）', protocol: null, multiplier: null, speed: null,
    regions: ['香港', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '资料未明确是否提供第三方订阅链接（待核实）',
    plansRaw: 'Y89/60 M25/125 M60/350 M110/750 M190/1.6T O169/120 O449/350 O849/700 D月680/500',
  },
  {
    brandId: 'lingdong', name: '灵动云', aliases: ['LingDong'],
    lineType: '专线线路（资料描述）', protocol: null, multiplier: null, speed: null,
    regions: ['香港', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '资料未明确是否提供第三方订阅链接（待核实）',
    plansRaw: 'M20/100 M50/300 M100/700 M180/1.5T Y99/70 O199/150 O499/400 O899/800 D月680/500',
  },
  {
    brandId: 'sujie', name: '速界', aliases: ['SpeedWorld'],
    lineType: '中转/专线（待核实）', protocol: null, multiplier: null, speed: null,
    regions: ['香港', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '资料未明确是否提供第三方订阅链接（待核实）',
    plansRaw: 'M15/50 Y90/70 M25/130 M50/260 M99/550 M200/1T',
  },
  {
    brandId: 'guangnianti', name: '光年梯', aliases: ['GuangNianTi', 'GNT'], restoredInV1: true,
    lineType: '专线线路（资料描述）', protocol: null, multiplier: null, speed: null,
    regions: ['香港', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '资料未明确是否提供第三方订阅链接（待核实）',
    notes: ['本轮已明确恢复纳入资料、套餐及适用比较范围', '推广入口核验通过后才允许开放（当前 enabled=false）'],
    plansRaw: 'O89/200 Y89/50 M18/110 M34/220 M68/450 M130/900 D月680/500',
  },
  {
    brandId: 'langwang', name: '浪网', aliases: ['WaveNet'],
    lineType: '专线线路（资料描述）', protocol: null, multiplier: null, speed: null,
    regions: ['香港', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '资料未明确是否提供第三方订阅链接（待核实）',
    plansRaw: 'Y119/80 M30/150 M70/400 M120/800 M200/2T O239/180 O569/450 O1099/900 D月680/500',
  },
  {
    brandId: 'bianyuan', name: '边缘节点', aliases: ['EdgeNode', 'Lonka'],
    lineType: '中转/专线（待核实）', protocol: null, multiplier: null, speed: null,
    regions: ['香港', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '资料未明确是否提供第三方订阅链接（待核实）',
    notes: ['多档价格含起步标识“+”，不得作为固定成交价', '不同套餐存在不同优惠码线索（by668 / xk808），不得统一套用'],
    plansRaw: 'M15/50 M23.50+/120 M35+/200 M50+/250 M100+/499 M200+/1T Y89/45 D年680+/500起可定制 O168/200 O299/450',
  },
  {
    brandId: 'jilian', name: '极连云', aliases: ['JiLianYun'],
    lineType: '专线线路（资料描述）', protocol: null, multiplier: null, speed: null,
    regions: ['香港', '日本', '新加坡', '美国'],
    clientDeliveryRaw: '资料未明确是否提供第三方订阅链接（待核实）',
    refundPolicy: '资料记录不接受退款（需复核正式服务条款）',
    notes: ['部分一次性套餐资料注明允许付费手动重置', '资料记录不接受退款，需复核正式条款'],
    plansRaw: 'Y96/60 M18/100 M32/200 M61/500 M122/1T O168/200 O399/600 D月680/500',
  },
];

function parsePlansForBrand(seed: BrandSeed): Plan[] {
  const tokens = seed.plansRaw.trim().split(/\s+/);
  return tokens.map((tok, idx) => {
    const [notation, customName] = tok.split('|');
    const isCustom = notation.startsWith('D');
    let billingPeriod: Plan['billingPeriod'] = 'monthly';
    let billingMonths: number | null = 1;
    let quotaPeriod: Plan['quotaPeriod'] = 'per_month';
    let rest = notation;

    if (isCustom) {
      billingPeriod = 'custom';
      billingMonths = notation.startsWith('D月') ? 1 : notation.startsWith('D年') ? 12 : null;
      quotaPeriod = 'custom';
      rest = notation.replace(/^D(月|年|一次)?/, '');
    } else if (notation.startsWith('Y')) {
      billingPeriod = 'annual';
      billingMonths = 12;
      quotaPeriod = 'per_month';
      rest = notation.slice(1);
    } else if (notation.startsWith('Q')) {
      billingPeriod = 'quarterly';
      billingMonths = 3;
      quotaPeriod = 'per_month';
      rest = notation.slice(1);
    } else if (notation.startsWith('O')) {
      billingPeriod = 'one_time';
      billingMonths = null;
      quotaPeriod = 'one_time_total';
      rest = notation.slice(1);
    } else if (notation.startsWith('M')) {
      billingPeriod = 'monthly';
      billingMonths = 1;
      quotaPeriod = 'per_month';
      rest = notation.slice(1);
    }

    const [pricePart, quotaPart] = rest.split('/');
    const isStartingPrice = pricePart.includes('+');
    const isEstimatedOrUnclearPrice = pricePart.includes('?');
    const priceMatch = pricePart.match(/(\d+(?:\.\d+)?)/);
    const parsedPrice = priceMatch ? Number(priceMatch[1]) : null;
    // Unclear prices (e.g. 无忧链接 61?/77?) must NOT be treated as exact prices in comparisons
    const firstPayment = isEstimatedOrUnclearPrice ? null : parsedPrice;

    const isApproximateQuota = (quotaPart || '').includes('约') || (quotaPart || '').includes('?') || (quotaPart || '').includes('起');
    let quotaUnit: Plan['quotaUnit'] = 'GB';
    let quota: number | null = null;
    if ((quotaPart || '').includes('定制')) {
      quotaUnit = 'CUSTOM';
      quota = null;
    } else {
      if ((quotaPart || '').toUpperCase().includes('T')) {
        quotaUnit = 'TB';
      }
      const qMatch = (quotaPart || '').match(/(\d+(?:\.\d+)?)/);
      quota = qMatch ? Number(qMatch[1]) : null;
    }

    const monthlyEquivalent =
      !isCustom &&
      billingPeriod !== 'one_time' &&
      firstPayment !== null &&
      billingMonths !== null &&
      !isStartingPrice
        ? round2(firstPayment / billingMonths)
        : null;

    const periodLabelMap: Record<Plan['billingPeriod'], string> = {
      monthly: '月付',
      quarterly: '季付',
      annual: '年付',
      one_time: '一次性流量包',
      custom: '定制方案',
    };

    const defaultPlanName =
      customName ||
      `${seed.name} ${periodLabelMap[billingPeriod]}${quota !== null && quotaUnit ? ` ${quota}${quotaUnit}` : ''}`;

    const isKexinOneTime = seed.brandId === 'kexinyun' && billingPeriod === 'one_time';
    const isWeituLimited = seed.brandId === 'weitu' && (billingPeriod === 'annual');
    const allowsPaidManualReset = seed.brandId === 'jilian' && billingPeriod === 'one_time' ? true : null;

    let noteParts: string[] = [];
    if (isEstimatedOrUnclearPrice) noteParts.push(`原始资料价格为“${pricePart}”，识别存疑，已置空精确价格待复核`);
    if (isStartingPrice) noteParts.push(`原始资料标注起步价“${pricePart}”，不得作为固定成交价`);
    if (isApproximateQuota) noteParts.push(`原始资料额度“${quotaPart}”含近似或待复核标记`);
    if (isKexinOneTime) noteParts.push('资料注明不参与优惠活动；“长期有效”不解释为服务永久运营保证');
    if (isWeituLimited) noteParts.push('资料提示该档位存在限量或节假日条件');
    if (allowsPaidManualReset) noteParts.push('资料注明允许付费手动重置');
    if (isCustom) noteParts.push('定制档位，不与普通个人套餐混合排序');

    return {
      planId: `${seed.brandId}-plan-${String(idx + 1).padStart(2, '0')}`,
      brandId: seed.brandId,
      planName: defaultPlanName,
      rawNotation: notation,
      firstPayment,
      isStartingPrice,
      isEstimatedOrUnclearPrice,
      currency: 'CNY',
      billingPeriod,
      billingMonths,
      monthlyEquivalent,
      quota,
      quotaUnit,
      isApproximateQuota,
      quotaPeriod,
      resetRule:
        seed.brandId === 'kexinyun' && billingPeriod !== 'one_time'
          ? '资料描述每 30 天自动刷新'
          : billingPeriod === 'one_time'
            ? '一次性总量，不按月重置'
            : null,
      rolloverRule: null,
      multiplier: seed.brandId === 'kexinyun' ? 1 : null,
      validity:
        billingPeriod === 'one_time'
          ? '一次性总量（资料常称不限时/长期有效，不构成服务永久运营保证）'
          : billingPeriod === 'annual'
            ? '12 个月周期'
            : billingPeriod === 'quarterly'
              ? '3 个月周期'
              : billingPeriod === 'monthly'
                ? '1 个月周期'
                : '按定制合同约定',
      deviceLimit: seed.deviceLimit ?? null,
      concurrencyLimit: seed.concurrencyLimit ?? null,
      renewalTerms: null,
      discountEligibility: isKexinOneTime ? 'EXCLUDED' : 'ELIGIBLE_UNVERIFIED',
      isCustomEnterprise: isCustom,
      isLimitedOrHoliday: isWeituLimited,
      allowsPaidManualReset,
      saleStatus: 'LISTED_IN_SOURCE',
      verificationStatus:
        isEstimatedOrUnclearPrice || isApproximateQuota ? 'CONFLICT' : 'UNVERIFIED',
      evidenceIds: [seed.brandId === 'kexinyun' ? 'EV-KEXINYUN-01' : 'EV-BRANDS-V22'],
      lastVerifiedAt: null,
      notes: noteParts.length > 0 ? noteParts.join('；') : null,
    };
  });
}

// Build Brands & Plans
const brands: Brand[] = BRAND_SEEDS.map((s) => {
  const isNoSub = NO_SUB_BRAND_IDS.has(s.brandId);
  let deliveryStatus: Brand['deliveryStatus'] = 'UNSPECIFIED_IN_SOURCE';
  if (isNoSub) deliveryStatus = 'NO_SUBSCRIPTION_LINK_STATED';
  else if (s.brandId === 'kexinyun') deliveryStatus = 'THIRD_PARTY_MENTIONED_CONFLICT';

  const conflictIds: string[] = [];
  if (s.brandId === 'kexinyun') conflictIds.push('CNF-001', 'CNF-002', 'CNF-003', 'CNF-004');
  if (s.brandId === 'wuyou') conflictIds.push('CNF-005');
  if (s.brandId === 'shenxing' || s.brandId === 'yunjiexian') conflictIds.push('CNF-006');
  if (s.brandId === 'bianyuan') conflictIds.push('CNF-007');

  return {
    brandId: s.brandId,
    slug: s.brandId,
    name: s.name,
    aliases: s.aliases ?? [],
    priorityRank: s.priorityRank ?? null,
    isFirstRecommended: s.brandId === 'kexinyun',
    restoredInV1: s.restoredInV1 ?? false,
    foundedYear: s.foundedYear ?? null,
    lineTypeClaim: s.lineType ?? null,
    protocolClaim: s.protocol ?? null,
    multiplierClaim: s.multiplier ?? null,
    speedClaim: s.speed ?? null,
    ipTypeClaim: s.ipType ?? null,
    deviceLimitClaim: s.deviceLimit ?? null,
    concurrencyLimitClaim: s.concurrencyLimit ?? null,
    nodeCountClaim: s.nodeCount ?? null,
    regionsClaim: s.regions ?? [],
    clientDeliveryRaw: s.clientDeliveryRaw ?? null,
    explicitNoSubscriptionLink: isNoSub,
    deliveryStatus,
    paymentMethodsClaim: s.paymentMethods ?? [],
    refundPolicyClaim: s.refundPolicy ?? null,
    hasCompletePlanTable: s.hasCompletePlanTable ?? true,
    eligibleForLowestPriceComparison: s.eligibleForLowestPrice ?? true,
    sourceType: 'BRAND_CLAIM',
    verificationStatus: conflictIds.length > 0 ? 'CONFLICT' : 'UNVERIFIED',
    availabilityStatus: 'UNVERIFIED_FROM_SOURCE',
    evidenceIds: s.brandId === 'kexinyun' ? ['EV-KEXINYUN-01', 'EV-BRANDS-V22'] : ['EV-BRANDS-V22'],
    conflictIds,
    notes: s.notes ?? [],
    observedAt: OBSERVED_AT,
  };
});

const plans: Plan[] = BRAND_SEEDS.flatMap((s) => parsePlansForBrand(s));

// 3. Build 22 Coupon Clues (Section 13)
const COUPON_SEEDS: Array<{ brandId: string; code: string; campaign?: string; raw?: string; excluded?: string[]; shared?: string }> = [
  { brandId: 'kexinyun', code: 'kexin888', campaign: '元旦优惠活动', raw: '折扣比例、适用周期与起止时间未完整确认；轻量不限时包明确不参与', excluded: ['kexinyun-plan-06'] },
  { brandId: 'firefly', code: 'firefly', raw: '截图标注8折，年付版不适用', excluded: ['firefly-plan-01'] },
  { brandId: 'weifeng', code: 'weifengse', raw: '截图标注9折' },
  { brandId: 'wuyou', code: 'wuyou666', raw: '截图标注8折，年付MINI链接不适用', excluded: ['wuyou-plan-01'] },
  { brandId: 'shanyue', code: 'shanyue', raw: '截图标注部分套餐8折，年付版不适用', excluded: ['shanyue-plan-01'] },
  { brandId: 'lingmao', code: 'lingmao', raw: '资料优惠码线索，适用范围与有效期待核实' },
  { brandId: 'kuajie', code: 'kuajie', raw: '资料优惠码线索，适用范围与有效期待核实' },
  { brandId: 'feimao', code: 'flycatess', raw: '资料优惠码线索，适用范围与有效期待核实' },
  { brandId: 'weitu', code: 'rabbit', raw: '资料优惠码线索，限量/节假日档位需单独核实' },
  { brandId: 'u1s1', code: 'U1S1', raw: '资料优惠码线索，适用范围与有效期待核实' },
  { brandId: 'guangsu', code: 'AMM', raw: '资料优惠码线索，适用范围与有效期待核实' },
  { brandId: 'sogo', code: 'sogo10000', raw: '资料优惠码线索，适用范围与有效期待核实' },
  { brandId: 'xingdaomeng', code: 'nmw88s', raw: '资料优惠码线索，适用范围与有效期待核实' },
  { brandId: 'yifan', code: '1FLYYUN', raw: '资料优惠码线索，适用范围与有效期待核实' },
  { brandId: 'muguang', code: 'mm88', raw: '资料优惠码线索，适用范围与有效期待核实' },
  { brandId: 'quanqiu', code: '988', raw: '资料优惠码线索，适用范围与有效期待核实' },
  { brandId: 'yinxingren', code: 'moonse', raw: '资料优惠码线索，适用范围与有效期待核实' },
  { brandId: 'dalaoyun', code: 'dly88', raw: '资料优惠码线索，适用范围与有效期待核实' },
  { brandId: 'shenxing', code: 'yjx888', raw: '资料优惠码线索', shared: '与云界线存在相同代码 yjx888，需分别核实品牌归属与适用条件' },
  { brandId: 'yunjiexian', code: 'yjx888', raw: '资料优惠码线索', shared: '与神行存在相同代码 yjx888，需分别核实品牌归属与适用条件' },
  { brandId: 'bianyuan', code: 'by668', raw: '边缘节点不同套餐存在不同折扣码，不得统一套用' },
  { brandId: 'bianyuan', code: 'xk808', raw: '边缘节点不同套餐存在不同折扣码，不得统一套用' },
];

const coupons: Coupon[] = COUPON_SEEDS.map((c, idx) => ({
  couponId: `CPN-${String(idx + 1).padStart(2, '0')}`,
  brandId: c.brandId,
  code: c.code,
  campaignName: c.campaign ?? null,
  discountType: 'unknown',
  discountValue: null,
  discountTextRaw: c.raw ?? null,
  validFrom: null,
  validUntil: null,
  eligiblePlanIds: [],
  excludedPlanIds: c.excluded ?? [],
  newUserOnly: null,
  renewalAllowed: null,
  stackable: null,
  sharedCodeWarning: c.shared ?? null,
  source: c.brandId === 'kexinyun' ? 'SRC-KEXINYUN-V1' : 'SRC-BRANDS-V2.2',
  verifiedAt: null,
  status: c.shared ? 'CONFLICT' : 'CLUE_UNVERIFIED',
  publicationPermission: 'DISCLOSE_AS_CLUE_ONLY',
}));

// 4. Build 28 Clients (Section 14)
const CLIENT_SEEDS: Array<Omit<Client, 'evidenceIds' | 'verificationStatus' | 'testStatus' | 'installChecklist' | 'commonIssues' | 'uninstallNotes'>> = [
  { clientId: 'clash-verge-rev', slug: 'clash-verge-rev', name: 'Clash Verge Rev', aliases: ['Clash Verge', 'CVR'], category: 'desktop', supportedPlatforms: ['Windows', 'macOS', 'Linux'], architectures: ['x64', 'arm64'], minimumOS: { Windows: 'Windows 10/11', macOS: 'macOS 11+', Linux: 'Ubuntu 20.04+ / 主流发行版' }, core: ['Mihomo (Clash.Meta)'], protocols: ['Shadowsocks', 'VMess', 'VLESS', 'Trojan', 'Hysteria2', 'TUIC'], configFormats: ['Clash YAML'], subscriptionFormats: ['Clash / Mihomo 订阅'], officialProject: 'https://github.com/clash-verge-rev/clash-verge-rev', officialStore: null, license: 'GPL-3.0', paidApp: false, releaseVersion: '以官方 GitHub Releases 最新稳定版为准', releaseDate: null, maintenanceStatus: 'ACTIVE_CANDIDATE' },
  { clientId: 'v2rayn', slug: 'v2rayn', name: 'v2rayN', aliases: ['V2RayN'], category: 'desktop', supportedPlatforms: ['Windows', 'macOS', 'Linux'], architectures: ['x64', 'arm64'], minimumOS: { Windows: 'Windows 10/11 (.NET Desktop Runtime)', macOS: 'macOS 12+', Linux: '主流桌面发行版' }, core: ['Xray-core', 'sing-box', 'Mihomo'], protocols: ['VMess', 'VLESS', 'Shadowsocks', 'Trojan', 'Hysteria2', 'WireGuard'], configFormats: ['JSON', 'URI Share Links'], subscriptionFormats: ['Base64', 'JSON', 'Clash'], officialProject: 'https://github.com/2dust/v2rayN', officialStore: null, license: 'GPL-3.0', paidApp: false, releaseVersion: '以官方 GitHub Releases 为准', releaseDate: null, maintenanceStatus: 'ACTIVE_CANDIDATE' },
  { clientId: 'flclash', slug: 'flclash', name: 'FlClash', aliases: ['FLClash'], category: 'cross_platform', supportedPlatforms: ['Windows', 'Android', 'macOS', 'Linux'], architectures: ['x64', 'arm64', 'arm64-v8a'], minimumOS: { Windows: 'Windows 10+', Android: 'Android 8.0+', macOS: 'macOS 11+', Linux: 'x64/arm64' }, core: ['Mihomo (Clash.Meta)'], protocols: ['Shadowsocks', 'VMess', 'VLESS', 'Trojan', 'Hysteria2', 'TUIC'], configFormats: ['Clash YAML'], subscriptionFormats: ['Clash / Mihomo 订阅'], officialProject: 'https://github.com/chen08209/FlClash', officialStore: null, license: 'GPL-3.0', paidApp: false, releaseVersion: '以官方 GitHub Releases 为准', releaseDate: null, maintenanceStatus: 'ACTIVE_CANDIDATE' },
  { clientId: 'clash-nyanpasu', slug: 'clash-nyanpasu', name: 'Clash Nyanpasu', aliases: ['Nyanpasu'], category: 'desktop', supportedPlatforms: ['Windows', 'macOS', 'Linux'], architectures: ['x64', 'arm64'], minimumOS: { Windows: 'Windows 10/11', macOS: 'macOS 11+', Linux: '主流发行版' }, core: ['Mihomo', 'Clash-rs'], protocols: ['Shadowsocks', 'VMess', 'VLESS', 'Trojan', 'Hysteria2'], configFormats: ['Clash YAML'], subscriptionFormats: ['Clash / Mihomo 订阅'], officialProject: 'https://github.com/libnyanpasu/clash-nyanpasu', officialStore: null, license: 'GPL-3.0', paidApp: false, releaseVersion: null, releaseDate: null, maintenanceStatus: 'MAINTAINED_VERIFY_RELEASE' },
  { clientId: 'hiddify', slug: 'hiddify', name: 'Hiddify', aliases: ['Hiddify App', 'Hiddify Next'], category: 'cross_platform', supportedPlatforms: ['Windows', 'Android', 'iOS/iPadOS', 'macOS', 'Linux'], architectures: ['x64', 'arm64', 'arm64-v8a'], minimumOS: { Windows: 'Windows 10+', Android: 'Android 8.0+', 'iOS/iPadOS': 'iOS 15+（逐版本核验）', macOS: 'macOS 11+', Linux: 'x64/arm64' }, core: ['sing-box'], protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria2', 'TUIC', 'SSH'], configFormats: ['sing-box JSON', 'Clash YAML'], subscriptionFormats: ['sing-box', 'Base64', 'Clash'], officialProject: 'https://github.com/hiddify/hiddify-app', officialStore: null, license: 'GPL-3.0', paidApp: false, releaseVersion: null, releaseDate: null, maintenanceStatus: 'MAINTAINED_VERIFY_RELEASE' },
  { clientId: 'karing', slug: 'karing', name: 'Karing', aliases: ['Karing Proxy'], category: 'cross_platform', supportedPlatforms: ['Windows', 'Android', 'iOS/iPadOS', 'macOS'], architectures: ['x64', 'arm64', 'arm64-v8a'], minimumOS: { Windows: 'Windows 10+', Android: 'Android 8.0+', 'iOS/iPadOS': 'iOS 15+（以商店页面为准）', macOS: 'macOS 12+' }, core: ['sing-box'], protocols: ['Shadowsocks', 'VMess', 'VLESS', 'Trojan', 'Hysteria2', 'TUIC'], configFormats: ['sing-box JSON', 'Clash YAML'], subscriptionFormats: ['Clash', 'sing-box', 'V2Ray Base64'], officialProject: 'https://github.com/KaringX/karing', officialStore: null, license: '专有/开源混合（以官方仓库声明为准）', paidApp: false, releaseVersion: null, releaseDate: null, maintenanceStatus: 'MAINTAINED_VERIFY_RELEASE' },
  { clientId: 'clash-mi', slug: 'clash-mi', name: 'Clash Mi', aliases: ['ClashMi'], category: 'cross_platform', supportedPlatforms: ['Windows', 'Android', 'iOS/iPadOS', 'macOS'], architectures: ['x64', 'arm64', 'arm64-v8a'], minimumOS: { Windows: 'Windows 10+', Android: 'Android 8.0+', 'iOS/iPadOS': 'iOS 15+（逐版本核验）', macOS: 'macOS 12+' }, core: ['Mihomo (Clash.Meta)'], protocols: ['Shadowsocks', 'VMess', 'VLESS', 'Trojan', 'Hysteria2'], configFormats: ['Clash YAML'], subscriptionFormats: ['Clash / Mihomo 订阅'], officialProject: 'https://github.com/KaringX/clashmi', officialStore: null, license: '以官方仓库为准', paidApp: false, releaseVersion: null, releaseDate: null, maintenanceStatus: 'MAINTAINED_VERIFY_RELEASE' },
  { clientId: 'clash-party', slug: 'clash-party', name: 'Clash Party', aliases: ['Mihomo Party'], category: 'desktop', supportedPlatforms: ['Windows', 'macOS', 'Linux'], architectures: ['x64', 'arm64'], minimumOS: { Windows: 'Windows 10+', macOS: 'macOS 11+', Linux: '主流桌面发行版' }, core: ['Mihomo (Clash.Meta)'], protocols: ['Shadowsocks', 'VMess', 'VLESS', 'Trojan', 'Hysteria2', 'TUIC'], configFormats: ['Clash YAML'], subscriptionFormats: ['Clash / Mihomo 订阅'], officialProject: 'https://github.com/mihomo-party-org/clash-party', officialStore: null, license: 'GPL-3.0', paidApp: false, releaseVersion: null, releaseDate: null, maintenanceStatus: 'MAINTAINED_VERIFY_RELEASE' },
  { clientId: 'v2rayng', slug: 'v2rayng', name: 'v2rayNG', aliases: ['V2RayNG'], category: 'mobile', supportedPlatforms: ['Android'], architectures: ['arm64-v8a', 'armeabi-v7a', 'x86_64'], minimumOS: { Android: 'Android 6.0+（建议 Android 9+）' }, core: ['Xray-core'], protocols: ['VMess', 'VLESS', 'Shadowsocks', 'Trojan', 'Hysteria2', 'WireGuard'], configFormats: ['JSON', 'URI'], subscriptionFormats: ['Base64', 'JSON'], officialProject: 'https://github.com/2dust/v2rayNG', officialStore: 'https://play.google.com/store/apps/details?id=com.v2ray.ang', license: 'GPL-3.0', paidApp: false, releaseVersion: '以官方 GitHub Releases 为准', releaseDate: null, maintenanceStatus: 'ACTIVE_CANDIDATE' },
  { clientId: 'clash-meta-for-android', slug: 'clash-meta-for-android', name: 'Clash Meta for Android', aliases: ['CMFA'], category: 'mobile', supportedPlatforms: ['Android'], architectures: ['arm64-v8a', 'armeabi-v7a', 'x86_64'], minimumOS: { Android: 'Android 7.0+' }, core: ['Mihomo (Clash.Meta)'], protocols: ['Shadowsocks', 'VMess', 'VLESS', 'Trojan', 'Hysteria2', 'TUIC'], configFormats: ['Clash YAML'], subscriptionFormats: ['Clash / Mihomo 订阅'], officialProject: 'https://github.com/MetaCubeX/ClashMetaForAndroid', officialStore: null, license: 'GPL-3.0', paidApp: false, releaseVersion: null, releaseDate: null, maintenanceStatus: 'MAINTAINED_VERIFY_RELEASE' },
  { clientId: 'nekobox-for-android', slug: 'nekobox-for-android', name: 'NekoBox for Android', aliases: ['NekoBox'], category: 'mobile', supportedPlatforms: ['Android'], architectures: ['arm64-v8a', 'armeabi-v7a'], minimumOS: { Android: 'Android 7.0+' }, core: ['sing-box'], protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria2', 'TUIC'], configFormats: ['sing-box JSON', 'URI'], subscriptionFormats: ['Base64', 'sing-box'], officialProject: 'https://github.com/MatsuriDayo/NekoBoxForAndroid', officialStore: null, license: 'GPL-3.0', paidApp: false, releaseVersion: null, releaseDate: null, maintenanceStatus: 'MAINTAINED_VERIFY_RELEASE' },
  { clientId: 'sing-box-for-android', slug: 'sing-box-for-android', name: 'sing-box for Android', aliases: ['SFA'], category: 'mobile', supportedPlatforms: ['Android'], architectures: ['arm64-v8a', 'armeabi-v7a'], minimumOS: { Android: 'Android 8.0+' }, core: ['sing-box'], protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria2', 'TUIC', 'WireGuard'], configFormats: ['sing-box JSON'], subscriptionFormats: ['sing-box 远程配置'], officialProject: 'https://github.com/SagerNet/sing-box', officialStore: null, license: 'GPL-3.0', paidApp: false, releaseVersion: null, releaseDate: null, maintenanceStatus: 'ACTIVE_CANDIDATE' },
  { clientId: 'shadowrocket', slug: 'shadowrocket', name: 'Shadowrocket', aliases: ['小火箭'], category: 'mobile', supportedPlatforms: ['iOS/iPadOS'], architectures: ['arm64'], minimumOS: { 'iOS/iPadOS': 'iOS 12.0+（以 App Store 当期要求为准，其他 Apple 设备需另行核对）' }, core: ['自研商业内核'], protocols: ['Shadowsocks', 'VMess', 'VLESS', 'Trojan', 'Hysteria2', 'TUIC', 'WireGuard'], configFormats: ['Shadowrocket Conf', 'URI'], subscriptionFormats: ['Base64', 'SIP008', 'Clash 转换兼容'], officialProject: null, officialStore: 'https://apps.apple.com/us/app/shadowrocket/id932747118', license: '商业付费软件（软件授权费与机场服务费完全独立）', paidApp: true, releaseVersion: '以 App Store 为准', releaseDate: null, maintenanceStatus: 'ACTIVE_CANDIDATE' },
  { clientId: 'stash', slug: 'stash', name: 'Stash', aliases: ['Stash iOS'], category: 'mobile', supportedPlatforms: ['iOS/iPadOS', 'macOS'], architectures: ['arm64'], minimumOS: { 'iOS/iPadOS': 'iOS 14+', macOS: 'macOS 12+ (Apple Silicon/对应版本)' }, core: ['Clash 规则兼容商业内核'], protocols: ['Shadowsocks', 'VMess', 'VLESS', 'Trojan', 'Hysteria2', 'TUIC'], configFormats: ['Clash YAML'], subscriptionFormats: ['Clash / Mihomo 订阅'], officialProject: 'https://stash.wiki/', officialStore: 'https://apps.apple.com/us/app/stash-rule-based-proxy/id1596063349', license: '商业付费软件', paidApp: true, releaseVersion: null, releaseDate: null, maintenanceStatus: 'ACTIVE_CANDIDATE' },
  { clientId: 'quantumult-x', slug: 'quantumult-x', name: 'Quantumult X', aliases: ['圈X', 'QX'], category: 'mobile', supportedPlatforms: ['iOS/iPadOS'], architectures: ['arm64'], minimumOS: { 'iOS/iPadOS': 'iOS 13+' }, core: ['自研商业内核'], protocols: ['Shadowsocks', 'VMess', 'Trojan', 'HTTP/SOCKS5'], configFormats: ['Quantumult X Conf'], subscriptionFormats: ['QX 订阅格式'], officialProject: null, officialStore: 'https://apps.apple.com/us/app/quantumult-x/id1443988620', license: '商业付费软件', paidApp: true, releaseVersion: null, releaseDate: null, maintenanceStatus: 'MAINTAINED_VERIFY_RELEASE' },
  { clientId: 'surge-5', slug: 'surge-5', name: 'Surge 5', aliases: ['Surge iOS'], category: 'mobile', supportedPlatforms: ['iOS/iPadOS'], architectures: ['arm64'], minimumOS: { 'iOS/iPadOS': 'iOS 15+' }, core: ['Surge 商业网络栈'], protocols: ['Shadowsocks', 'VMess', 'Trojan', 'TUIC', 'Hysteria2', 'Snell', 'WireGuard'], configFormats: ['Surge Conf'], subscriptionFormats: ['Surge Managed Profile'], officialProject: 'https://nssurge.com/', officialStore: 'https://apps.apple.com/us/app/surge-5/id1442620678', license: '商业订阅/买断授权', paidApp: true, releaseVersion: null, releaseDate: null, maintenanceStatus: 'ACTIVE_CANDIDATE' },
  { clientId: 'sing-box-for-ios', slug: 'sing-box-for-ios', name: 'sing-box for iOS', aliases: ['SFI'], category: 'mobile', supportedPlatforms: ['iOS/iPadOS'], architectures: ['arm64'], minimumOS: { 'iOS/iPadOS': 'iOS 15+' }, core: ['sing-box'], protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria2', 'TUIC'], configFormats: ['sing-box JSON'], subscriptionFormats: ['sing-box 远程配置'], officialProject: 'https://github.com/SagerNet/sing-box', officialStore: 'https://apps.apple.com/us/app/sing-box-vt/id6673731168', license: 'GPL-3.0', paidApp: false, releaseVersion: null, releaseDate: null, maintenanceStatus: 'ACTIVE_CANDIDATE' },
  { clientId: 'streisand', slug: 'streisand', name: 'Streisand', aliases: [], category: 'mobile', supportedPlatforms: ['iOS/iPadOS'], architectures: ['arm64'], minimumOS: { 'iOS/iPadOS': 'iOS 14+' }, core: ['Xray-core / sing-box'], protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria2'], configFormats: ['URI', 'JSON'], subscriptionFormats: ['Base64', 'JSON'], officialProject: null, officialStore: 'https://apps.apple.com/us/app/streisand/id6450534064', license: '免费闭源（含内购项以商店为准）', paidApp: false, releaseVersion: null, releaseDate: null, maintenanceStatus: 'MAINTAINED_VERIFY_RELEASE' },
  { clientId: 'potatso', slug: 'potatso', name: 'Potatso', aliases: ['Potatso Lite'], category: 'mobile', supportedPlatforms: ['iOS/iPadOS'], architectures: ['arm64'], minimumOS: { 'iOS/iPadOS': 'iOS 12+' }, core: ['传统轻量代理内核'], protocols: ['Shadowsocks', 'SOCKS5', 'HTTP'], configFormats: ['URI'], subscriptionFormats: ['基础订阅（新协议支持有限）'], officialProject: null, officialStore: null, license: '免费/内购（维护状态需核验）', paidApp: false, releaseVersion: null, releaseDate: null, maintenanceStatus: 'LEGACY_OR_VERIFY' },
  { clientId: 'oneclick', slug: 'oneclick', name: 'OneClick', aliases: [], category: 'mobile', supportedPlatforms: ['iOS/iPadOS', 'Android'], architectures: ['arm64', 'arm64-v8a'], minimumOS: { 'iOS/iPadOS': 'iOS 13+', Android: 'Android 7.0+' }, core: ['V2Ray / Trojan 兼容内核'], protocols: ['VMess', 'Trojan', 'Shadowsocks'], configFormats: ['URI'], subscriptionFormats: ['Base64 订阅'], officialProject: null, officialStore: null, license: '免费闭源（协议与维护状态需核验）', paidApp: false, releaseVersion: null, releaseDate: null, maintenanceStatus: 'LEGACY_OR_VERIFY' },
  { clientId: 'surge-mac', slug: 'surge-mac', name: 'Surge Mac', aliases: ['Surge for macOS'], category: 'desktop', supportedPlatforms: ['macOS'], architectures: ['arm64', 'x64'], minimumOS: { macOS: 'macOS 12+' }, core: ['Surge 商业网络栈'], protocols: ['Shadowsocks', 'VMess', 'Trojan', 'TUIC', 'Hysteria2', 'Snell', 'WireGuard'], configFormats: ['Surge Conf'], subscriptionFormats: ['Surge Managed Profile'], officialProject: 'https://nssurge.com/', officialStore: null, license: '商业付费授权', paidApp: true, releaseVersion: null, releaseDate: null, maintenanceStatus: 'ACTIVE_CANDIDATE' },
  { clientId: 'sing-box-for-macos', slug: 'sing-box-for-macos', name: 'sing-box for macOS', aliases: ['SFM'], category: 'desktop', supportedPlatforms: ['macOS'], architectures: ['arm64', 'x64'], minimumOS: { macOS: 'macOS 13+' }, core: ['sing-box'], protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria2', 'TUIC'], configFormats: ['sing-box JSON'], subscriptionFormats: ['sing-box 远程配置'], officialProject: 'https://github.com/SagerNet/sing-box', officialStore: null, license: 'GPL-3.0', paidApp: false, releaseVersion: null, releaseDate: null, maintenanceStatus: 'ACTIVE_CANDIDATE' },
  { clientId: 'v2raya', slug: 'v2raya', name: 'v2rayA', aliases: ['V2RayA'], category: 'desktop', supportedPlatforms: ['Linux', 'Windows', 'macOS'], architectures: ['x64', 'arm64'], minimumOS: { Linux: 'systemd / Docker 主流 Linux', Windows: 'Windows 10+', macOS: 'macOS 11+' }, core: ['Xray-core', 'v2ray-core'], protocols: ['VMess', 'VLESS', 'Shadowsocks', 'Trojan', 'SSR'], configFormats: ['Web UI 管理', 'JSON'], subscriptionFormats: ['Base64', 'URI'], officialProject: 'https://github.com/v2rayA/v2rayA', officialStore: null, license: 'AGPL-3.0', paidApp: false, releaseVersion: null, releaseDate: null, maintenanceStatus: 'ACTIVE_CANDIDATE' },
  { clientId: 'sing-box-for-desktop', slug: 'sing-box-for-desktop', name: 'sing-box for Desktop', aliases: ['sing-box CLI/Desktop'], category: 'desktop', supportedPlatforms: ['Windows', 'macOS', 'Linux'], architectures: ['x64', 'arm64'], minimumOS: { Windows: 'Windows 10+', macOS: 'macOS 12+', Linux: 'glibc / musl 发行版' }, core: ['sing-box'], protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria2', 'TUIC', 'WireGuard'], configFormats: ['sing-box JSON'], subscriptionFormats: ['手动/脚本拉取 JSON'], officialProject: 'https://github.com/SagerNet/sing-box', officialStore: null, license: 'GPL-3.0', paidApp: false, releaseVersion: null, releaseDate: null, maintenanceStatus: 'ACTIVE_CANDIDATE' },
  { clientId: 'openclash', slug: 'openclash', name: 'OpenClash', aliases: ['luci-app-openclash'], category: 'router_gateway', supportedPlatforms: ['OpenWrt'], architectures: ['x86_64', 'aarch64', 'mipsel', 'armv7'], minimumOS: { OpenWrt: 'OpenWrt 21.02+（需核对防火墙 nftables/iptables 及固件架构）' }, core: ['Mihomo (Clash.Meta)'], protocols: ['Shadowsocks', 'VMess', 'VLESS', 'Trojan', 'Hysteria2', 'TUIC'], configFormats: ['Clash YAML'], subscriptionFormats: ['Clash / Mihomo 订阅'], officialProject: 'https://github.com/vernesong/OpenClash', officialStore: null, license: 'GPL-3.0', paidApp: false, releaseVersion: null, releaseDate: null, maintenanceStatus: 'ACTIVE_CANDIDATE' },
  { clientId: 'passwall2', slug: 'passwall2', name: 'PassWall2', aliases: ['luci-app-passwall2'], category: 'router_gateway', supportedPlatforms: ['OpenWrt'], architectures: ['x86_64', 'aarch64', 'mipsel', 'armv7'], minimumOS: { OpenWrt: 'OpenWrt 22.03+（以固件与架构依赖为准）' }, core: ['Xray-core', 'sing-box'], protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria2'], configFormats: ['LuCI UCI', 'JSON'], subscriptionFormats: ['Base64', 'JSON'], officialProject: 'https://github.com/xiaorouji/openwrt-passwall2', officialStore: null, license: 'MIT', paidApp: false, releaseVersion: null, releaseDate: null, maintenanceStatus: 'ACTIVE_CANDIDATE' },
  { clientId: 'nikki', slug: 'nikki', name: 'Nikki', aliases: ['OpenWrt Nikki', 'MihomoTProxy'], category: 'router_gateway', supportedPlatforms: ['OpenWrt'], architectures: ['x86_64', 'aarch64'], minimumOS: { OpenWrt: 'OpenWrt 23.05+ (nftables / firewall4)' }, core: ['Mihomo (Clash.Meta)'], protocols: ['Shadowsocks', 'VMess', 'VLESS', 'Trojan', 'Hysteria2', 'TUIC'], configFormats: ['Clash YAML'], subscriptionFormats: ['Clash / Mihomo 订阅'], officialProject: 'https://github.com/nikkinikki-org/OpenWrt-nikki', officialStore: null, license: 'MIT', paidApp: false, releaseVersion: null, releaseDate: null, maintenanceStatus: 'ACTIVE_CANDIDATE' },
  { clientId: 'homeproxy', slug: 'homeproxy', name: 'HomeProxy', aliases: ['luci-app-homeproxy'], category: 'router_gateway', supportedPlatforms: ['OpenWrt'], architectures: ['x86_64', 'aarch64'], minimumOS: { OpenWrt: 'ImmortalWrt / OpenWrt 23.05+ (firewall4)' }, core: ['sing-box'], protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria2', 'TUIC'], configFormats: ['sing-box JSON', 'LuCI UCI'], subscriptionFormats: ['sing-box / Base64 转换'], officialProject: 'https://github.com/immortalwrt/homeproxy', officialStore: null, license: 'GPL-3.0', paidApp: false, releaseVersion: null, releaseDate: null, maintenanceStatus: 'ACTIVE_CANDIDATE' },
];

const clients: Client[] = CLIENT_SEEDS.map((c) => ({
  ...c,
  verificationStatus: 'PARTIALLY_VERIFIED',
  testStatus: 'DOCS_ONLY',
  installChecklist: [
    '核对当前设备操作系统版本与 CPU 架构（x64 / arm64 / arm64-v8a）',
    '仅从官方 GitHub Releases 或官方应用商店获取安装包，切勿使用未知第三方打包文件',
    '确认所用服务商是否提供对应格式的第三方订阅（若服务商仅限专属客户端，则无法直接导入）',
  ],
  commonIssues: [
    '安装包架构选错（例如在 ARM64 设备误装 x64 安装包）导致无法运行',
    '服务商订阅格式与客户端内核版本不匹配导致解析报错',
    '系统代理开关与 TUN 虚拟网卡模式混用造成 DNS 异常或回环',
  ],
  uninstallNotes: '卸载前先关闭系统代理与 TUN 模式，避免残留代理地址导致本地断网；必要时重置系统网络代理设置。',
  evidenceIds: ['EV-CLIENTS-V20'],
}));

// 5. Evidence & Conflicts Registries
const evidenceRegistry = [
  { evidenceId: 'EV-KEXINYUN-01', sourceId: 'SRC-KEXINYUN-V1', title: '可信云重点品牌资料（2026-12-26）', sourceType: 'BRAND_CLAIM', observedAt: '2026-12-26', publicationPermission: 'SANITIZED_FACTS_ONLY', notes: '含六档套餐、地区节点、优惠码线索与介绍文字，存在协议/线路/节点数/客户端4项内部冲突已登记' },
  { evidenceId: 'EV-BRANDS-V22', sourceId: 'SRC-BRANDS-V2.2', title: '推广机场品牌清单 V2.2（2026-12-28）', sourceType: 'USER_PROVIDED', observedAt: '2026-12-28', publicationPermission: 'SANITIZED_FACTS_ONLY', notes: '覆盖 34 家品牌档案、初始价格线索、客户端交付描述与 22 条优惠线索；非实时在售核验' },
  { evidenceId: 'EV-CLIENTS-V20', sourceId: 'SRC-CLIENTS-V2.0', title: '通用机场代理客户端大全知识库 V2.0（2026-12-22）', sourceType: 'USER_PROVIDED', observedAt: '2026-12-22', publicationPermission: 'SANITIZED_FACTS_ONLY', notes: '覆盖 6 大平台与 28 款软件档案；具体版本与商店可用性仍需逐版本核验' },
];

const dataConflicts = [
  { conflictId: 'CNF-001', brandId: 'kexinyun', field: 'protocolClaim', sourceA: '截图归纳：协议未明确', sourceB: '介绍文字：提及支持 VLESS 协议', status: 'OPEN', resolutionPolicy: '同时展示两处来源声明，未实机核验前不合并为单一已核验事实' },
  { conflictId: 'CNF-002', brandId: 'kexinyun', field: 'lineTypeClaim', sourceA: '基础信息：全 IEPL 专线', sourceB: '介绍文字：部分套餐提供 IPLC 线路', status: 'OPEN', resolutionPolicy: '保留差异说明，不简化为单一线路断言' },
  { conflictId: 'CNF-003', brandId: 'kexinyun', field: 'nodeCountClaim', sourceA: '基础信息：60+ 节点', sourceB: '地区明细相加：香港20+台湾5+日本10+新加坡10+美国10+马来西亚2=57个', status: 'OPEN', resolutionPolicy: '同时标注 57 个已列节点与 60+ 标称范围差异' },
  { conflictId: 'CNF-004', brandId: 'kexinyun', field: 'clientDeliveryRaw', sourceA: '基础信息：自研客户端', sourceB: '介绍文字：提及自研客户端与第三方订阅双支持', status: 'OPEN', resolutionPolicy: '标记 THIRD_PARTY_MENTIONED_CONFLICT，明确订阅格式与适用套餐未完整确认' },
  { conflictId: 'CNF-005', brandId: 'wuyou', field: 'firstPayment', sourceA: '随心链接疑似 ¥61、忘忧链接疑似 ¥77', sourceB: '截图识别不清', status: 'OPEN', resolutionPolicy: '精确价格字段置 null，排除出精确最低价计算' },
  { conflictId: 'CNF-006', brandId: 'shenxing / yunjiexian', field: 'couponCode', sourceA: '神行优惠码线索 yjx888', sourceB: '云界线优惠码线索 yjx888', status: 'OPEN', resolutionPolicy: '标注重复代码警告，不得默认通用，需分别核验归属' },
  { conflictId: 'CNF-007', brandId: 'bianyuan', field: 'firstPayment / coupon', sourceA: '多档价格带“+”起步价；存在 by668 与 xk808 两个码', sourceB: '未给出固定成交价与分档映射', status: 'OPEN', resolutionPolicy: '标记 isStartingPrice=true，不作为固定成交价，两个优惠码分开登记' },
];

// 6. Write outputs
ensureDir(path.join(ROOT, 'private', 'sources'));
ensureDir(path.join(ROOT, 'src', 'data', 'brands'));
ensureDir(path.join(ROOT, 'src', 'data', 'plans'));
ensureDir(path.join(ROOT, 'src', 'data', 'coupons'));
ensureDir(path.join(ROOT, 'src', 'data', 'clients'));
ensureDir(path.join(ROOT, 'src', 'data', 'evidence'));

fs.writeFileSync(path.join(ROOT, 'private', 'sources', 'source-registry.json'), JSON.stringify(sourceRegistry, null, 2), 'utf8');
fs.writeFileSync(path.join(ROOT, 'src', 'data', 'brands', 'brands.json'), JSON.stringify(brands, null, 2), 'utf8');
fs.writeFileSync(path.join(ROOT, 'src', 'data', 'plans', 'plans.json'), JSON.stringify(plans, null, 2), 'utf8');
fs.writeFileSync(path.join(ROOT, 'src', 'data', 'coupons', 'coupons.json'), JSON.stringify(coupons, null, 2), 'utf8');
fs.writeFileSync(path.join(ROOT, 'src', 'data', 'clients', 'clients.json'), JSON.stringify(clients, null, 2), 'utf8');
fs.writeFileSync(path.join(ROOT, 'src', 'data', 'evidence', 'evidence.json'), JSON.stringify(evidenceRegistry, null, 2), 'utf8');
fs.writeFileSync(path.join(ROOT, 'EVIDENCE-REGISTRY.json'), JSON.stringify(evidenceRegistry, null, 2), 'utf8');
fs.writeFileSync(path.join(ROOT, 'data-conflicts.json'), JSON.stringify(dataConflicts, null, 2), 'utf8');

// Missing fields CSV
const missingRows = ['entityType,entityId,field,reason'];
for (const b of brands) {
  if (b.protocolClaim === null) missingRows.push(`brand,${b.brandId},protocolClaim,原始资料未明确协议`);
  if (b.multiplierClaim === null) missingRows.push(`brand,${b.brandId},multiplierClaim,原始资料未明确倍率`);
  if (b.refundPolicyClaim === null) missingRows.push(`brand,${b.brandId},refundPolicyClaim,原始资料未明确退款条款`);
}
fs.writeFileSync(path.join(ROOT, 'missing-fields.csv'), missingRows.join('\n'), 'utf8');

// DATA-STATUS.json
const personalPlans = plans.filter((p) => !p.isCustomEnterprise);
const customPlans = plans.filter((p) => p.isCustomEnterprise);
const noSubCount = brands.filter((b) => b.explicitNoSubscriptionLink).length;

const dataStatus = {
  updatedAt: IMPORTED_AT,
  sourcesTotal: sourceRegistry.length,
  sourcesPresent: sourceRegistry.filter((s) => s.exists).length,
  brandsTotal: brands.length,
  brandsDeduplicated: new Set(brands.map((b) => b.brandId)).size,
  restoredBrands: ['guangnianti'],
  explicitNoSubscriptionLinkCount: noSubCount,
  explicitNoSubscriptionLinkRatio: round2((noSubCount / brands.length) * 100),
  plansTotalNormalized: plans.length,
  personalPlansCount: personalPlans.length,
  customPlansCount: customPlans.length,
  verifiedOnSalePlansCount: plans.filter((p) => p.verificationStatus === 'VERIFIED').length,
  couponCluesCount: coupons.length,
  verifiedActiveCouponsCount: coupons.filter((c) => c.status === 'VERIFIED_ACTIVE').length,
  clientsTotal: clients.length,
  platformsTotal: 6,
  conflictsOpenCount: dataConflicts.length,
  evidenceRecordsCount: evidenceRegistry.length,
};

fs.writeFileSync(path.join(ROOT, 'DATA-STATUS.json'), JSON.stringify(dataStatus, null, 2), 'utf8');

// DATA-AUDIT.md
const auditMd = `# DATA-AUDIT.md — 梯子工具授权资料与事实库审计报告

- **审计时间**：${IMPORTED_AT}
- **原始资料目录**：\`${SOURCE_DIR}\`
- **资料核验结果**：${dataStatus.sourcesPresent} / ${dataStatus.sourcesTotal} 份授权原始文件全部读取并完成 SHA-256 哈希登记（详见 \`private/sources/source-registry.json\`）。

## 1. 核心实体统计口径
| 指标 | 数量 | 口径说明 |
|---|---:|---|
| 授权品牌总数（去重） | ${dataStatus.brandsDeduplicated} | 含已恢复品牌 **光年梯** (\`guangnianti\`) |
| 明确含“不提供订阅链接”描述品牌 | ${dataStatus.explicitNoSubscriptionLinkCount} | 占 34 家样本的 **${dataStatus.explicitNoSubscriptionLinkRatio}%**（其余 21 家未直接推定为支持订阅） |
| 规范化套餐记录总数 | ${dataStatus.plansTotalNormalized} | 个人套餐 ${dataStatus.personalPlansCount} 条 + 定制方案 ${dataStatus.customPlansCount} 条（分离统计） |
| 已核验实时在售套餐数 | ${dataStatus.verifiedOnSalePlansCount} | 全部标记为 \`UNVERIFIED\` 或 \`CONFLICT\`，未将静态资料冒充实时核验 |
| 优惠码线索总数 | ${dataStatus.couponCluesCount} | 已核验有效活动 **${dataStatus.verifiedActiveCouponsCount}** 条；全部仅作线索披露 |
| 客户端实体数 | ${dataStatus.clientsTotal} | 覆盖 Windows / Android / iOS / macOS / Linux / OpenWrt 六大平台 |
| 已登记资料冲突项 | ${dataStatus.conflictsOpenCount} | 全部保留在 \`data-conflicts.json\`，不静默覆盖 |

## 2. 重点治理说明
1. **可信云**：已登记协议（未明确 vs VLESS）、线路（全 IEPL vs 部分 IPLC）、节点数（60+ vs 地区相加 57 个）、客户端交付（自研 vs 第三方订阅提及）共 4 项内部冲突；优惠码 \`kexin888\` 缺折扣比例与有效期，轻量不限时包明确排除。
2. **大佬云**：资料仅含起步描述，\`hasCompletePlanTable=false\`、\`eligibleForLowestPriceComparison=false\`。
3. **无忧链接**：随心链接（疑似 ¥61）与忘忧链接（疑似 ¥77）精确价格置 \`null\`。
4. **边缘节点**：多档含“+”起步价，标记 \`isStartingPrice=true\`；\`by668\` 与 \`xk808\` 分别登记。
5. **神行 / 云界线**：共享线索码 \`yjx888\`，已登记 \`CNF-006\` 冲突。
6. **推广链接隔离**：34 条原始推广 URL 逐字保存于 \`private/commercial/affiliate-links.json\`，全部 \`enabled: false\`，不进入公开静态产物。
`;
fs.writeFileSync(path.join(ROOT, 'DATA-AUDIT.md'), auditMd, 'utf8');

console.log('Data import completed:', JSON.stringify(dataStatus, null, 2));

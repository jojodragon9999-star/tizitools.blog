import type { Brand, Client } from '../../data/schemas';

export type CompatibilityGrade =
  | 'CONDITIONS_MET'
  | 'PARTIAL_MATCH'
  | 'NEEDS_VERIFICATION'
  | 'NOT_SUPPORTED'
  | 'NOT_DEVICE_TESTED';

export interface ClientCheckInput {
  platform: 'Windows' | 'Android' | 'iOS/iPadOS' | 'macOS' | 'Linux' | 'OpenWrt';
  architecture: string;
  clientId: string;
  brandDelivery?: Brand['deliveryStatus'] | 'UNKNOWN';
}

export interface ClientCheckResult {
  clientName: string;
  platformSupported: boolean;
  architectureSupported: boolean | null;
  minimumOSNote: string;
  deliveryCompatible: 'COMPATIBLE_IF_SUB_PROVIDED' | 'BLOCKED_EXCLUSIVE_APP' | 'NEEDS_VERIFICATION';
  deviceTestStatus: Client['testStatus'];
  overallGrade: CompatibilityGrade;
  summary: string;
  warnings: string[];
}

// Tool 6: Client Compatibility Checker
export function checkClientCompatibility(
  clients: Client[],
  input: ClientCheckInput
): ClientCheckResult | { error: string } {
  const client = clients.find((c) => c.clientId === input.clientId);
  if (!client) return { error: '未找到对应客户端档案。' };

  const platformSupported = client.supportedPlatforms.includes(input.platform);
  const archNorm = input.architecture.trim().toLowerCase();
  const archSupported =
    !archNorm || archNorm === 'unknown'
      ? null
      : client.architectures.some((a) => a.toLowerCase() === archNorm);

  const minimumOSNote = client.minimumOS[input.platform] ?? '该平台暂无官方支持记录';
  const warnings: string[] = [];

  let deliveryCompatible: ClientCheckResult['deliveryCompatible'] = 'NEEDS_VERIFICATION';
  if (input.brandDelivery === 'NO_SUBSCRIPTION_LINK_STATED' || input.brandDelivery === 'EXCLUSIVE_APP_ONLY_STATED') {
    deliveryCompatible = 'BLOCKED_EXCLUSIVE_APP';
    warnings.push('所选服务商资料明确写有“不提供订阅链接 / 仅专属客户端”，即使本机能安装该第三方软件也无法直接导入订阅。');
  } else if (input.brandDelivery === 'THIRD_PARTY_MENTIONED_CONFLICT') {
    deliveryCompatible = 'NEEDS_VERIFICATION';
    warnings.push('所选服务商存在“自研客户端 vs 第三方订阅”资料冲突，需先核对具体套餐是否提供对应订阅格式。');
  } else {
    deliveryCompatible = 'NEEDS_VERIFICATION';
    warnings.push('服务商交付方式未明确或未核验，请先确认后台是否提供与该客户端匹配的订阅格式。');
  }

  let overallGrade: CompatibilityGrade;
  if (!platformSupported) {
    overallGrade = 'NOT_SUPPORTED';
    warnings.push(`${client.name} 在本站档案中未列出 ${input.platform} 平台支持，不得假定可安装运行。`);
  } else if (archSupported === false) {
    overallGrade = 'NOT_SUPPORTED';
    warnings.push(`所选 CPU 架构（${input.architecture}）不在该软件常见发行架构（${client.architectures.join(' / ')}）中。`);
  } else if (deliveryCompatible === 'BLOCKED_EXCLUSIVE_APP') {
    overallGrade = 'PARTIAL_MATCH';
  } else if (archSupported === null) {
    overallGrade = 'NEEDS_VERIFICATION';
  } else {
    overallGrade = 'CONDITIONS_MET';
  }

  warnings.push('注意：软件可下载安装 ≠ 可直接使用某家机场；当前结论基于文档与发行资料，未执行真机实测。');

  return {
    clientName: client.name,
    platformSupported,
    architectureSupported: archSupported,
    minimumOSNote,
    deliveryCompatible,
    deviceTestStatus: client.testStatus,
    overallGrade,
    summary:
      overallGrade === 'NOT_SUPPORTED'
        ? `明确不支持：${client.name} 与 ${input.platform} / ${input.architecture || '未知架构'} 条件不匹配。`
        : overallGrade === 'PARTIAL_MATCH'
          ? `部分符合：本机可安装 ${client.name}，但受限于服务商专属客户端交付方式，无法直接导入第三方订阅。`
          : overallGrade === 'CONDITIONS_MET'
            ? `条件符合（文档级）：${client.name} 存在 ${input.platform} (${input.architecture}) 发行候选，仍需核对服务商订阅格式。`
            : `资料待核实：请补充 CPU 架构或核实服务商交付方式。`,
    warnings,
  };
}

// Tool 7: Brand Delivery Method Lookup
export function lookupBrandDelivery(brands: Brand[], query: string) {
  const q = query.trim().toLowerCase();
  const matched = q
    ? brands.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.brandId.toLowerCase().includes(q) ||
          b.aliases.some((a) => a.toLowerCase().includes(q))
      )
    : brands;

  const noSubCount = brands.filter((b) => b.explicitNoSubscriptionLink).length;
  return {
    totalBrands: brands.length,
    explicitNoSubscriptionCount: noSubCount,
    explicitNoSubscriptionRatioPercent: Math.round((noSubCount / brands.length) * 10000) / 100,
    matched: matched.map((b) => ({
      brandId: b.brandId,
      name: b.name,
      deliveryStatus: b.deliveryStatus,
      explicitNoSubscriptionLink: b.explicitNoSubscriptionLink,
      clientDeliveryRaw: b.clientDeliveryRaw,
      verificationStatus: b.verificationStatus,
      observedAt: b.observedAt,
    })),
  };
}

// Tool 9: Local Fault Diagnosis Decision Tree
export interface FaultDiagnosisInput {
  symptom:
    | 'subscription_import_failed'
    | 'connection_timeout'
    | 'abnormal_data_usage'
    | 'valid_plan_no_data'
    | 'client_incompatible'
    | 'reset_vs_expiry';
  multiDeviceReproduced: 'yes' | 'no' | 'unknown';
  platform: 'Windows' | 'Android' | 'iOS/iPadOS' | 'macOS' | 'Linux' | 'OpenWrt';
}

export function diagnoseNetworkFault(input: FaultDiagnosisInput) {
  const baseDisclaimer = '本诊断树完全在本地运行，不收集任何订阅地址、账号或密码，也不对外网发起扫描。';

  if (input.symptom === 'subscription_import_failed') {
    return {
      category: '订阅与交付方式故障',
      likelyLayer: input.multiDeviceReproduced === 'yes' ? '服务商交付方式或订阅格式层' : '本机客户端版本或本地网络层',
      steps: [
        { target: '核对交付方式', action: '确认该机场是否属于“仅专属客户端、不提供订阅链接”的品牌', expected: '后台明确提供对应客户端的订阅格式', abnormal: '后台无订阅链接或仅提供专属安装包', next: '改用服务商专属客户端，或查阅《品牌交付方式查询》' },
        { target: '核对格式与内核', action: '确认链接是 Clash YAML、sing-box JSON 还是 Base64，并与当前客户端内核匹配', expected: '客户端支持该格式且内核为较新版本', abnormal: '旧版客户端无法解析 VLESS / Hysteria2 字段', next: '从官方发布页更新客户端或切换正确订阅格式' },
        { target: '排除本地网络拦截', action: '检查系统时间是否准确、是否存在本地代理回环或 DNS 污染', expected: '本机时间误差在 30 秒内且无残留无效代理', abnormal: '证书校验失败或拉取超时', next: '先关闭旧系统代理，同步系统时间后重试' },
      ],
      recovery: '若导入失败后无法上网，先检查系统代理设置并关闭残留代理开关。',
      whenToContactProvider: '多台设备在同一网络与不同网络下均返回 403/404 或套餐未下发时，联系对应服务商工单。',
      disclaimer: baseDisclaimer,
    };
  }

  if (input.symptom === 'abnormal_data_usage') {
    return {
      category: '流量异常消耗与倍率排查',
      likelyLayer: '节点倍率 / 后台同步 / 分流规则层',
      steps: [
        { target: '检查节点倍率', action: '核对近期使用的节点是否为 1.5x / 2x / 5x 高倍率节点', expected: '后台计费量 ≈ 实际传输量 × 加权倍率', abnormal: '误将 2x 节点用于大文件下载或 4K 视频', next: '使用本站《混合倍率计算器》复算真实扣量' },
        { target: '检查全局模式与后台更新', action: '确认是否开启了全局代理导致系统更新、云盘同步、P2P 流量全部走代理', expected: '仅必要域名走代理规则（Rule 模式）', abnormal: '全局模式下 Windows Update / iCloud / 网盘消耗数十 GB', next: '切换规则分流模式并关闭后台自动更新走代理' },
        { target: '区分已计费与实际传输', action: '比对客户端本地统计（常为实际传输）与机场后台统计（含倍率且双向上下行合并）', expected: '理解两者口径差异', abnormal: '闲置时段仍持续暴增', next: '在服务商后台重置订阅密钥并检查是否有异常共享设备' },
      ],
      recovery: '如怀疑订阅链接泄露，立即在服务商后台重置订阅 Token，切勿在公开群组粘贴链接。',
      whenToContactProvider: '关闭全部设备后后台流量仍持续异常增长时，导出时间段记录联系服务商核查。',
      disclaimer: baseDisclaimer,
    };
  }

  if (input.symptom === 'valid_plan_no_data' || input.symptom === 'reset_vs_expiry') {
    return {
      category: '周期重置日与到期日混淆',
      likelyLayer: '套餐计费规则与周期计算层',
      steps: [
        { target: '区分到期日与重置日', action: '在后台分别查看“套餐到期时间”和“下次流量重置时间”', expected: '年付套餐常见每 30 天或每月固定日刷新一次额度', abnormal: '当月额度已用尽但距下次刷新日尚有数天', next: '使用《流量重置日计算器》核对下次刷新时间' },
        { target: '确认套餐类型', action: '确认所购是否为一次性不限时流量包', expected: '一次性包总流量用完即止，不会按月刷新', abnormal: '误将一次性包当作月付周期包', next: '检查服务商是否支持加购流量包或付费手动重置' },
      ],
      recovery: '无需重装客户端，等待周期刷新或核对后台剩余额度即可。',
      whenToContactProvider: '已过明确重置日 24 小时仍未刷新额度时联系服务商。',
      disclaimer: baseDisclaimer,
    };
  }

  if (input.symptom === 'client_incompatible') {
    return {
      category: '设备系统与 CPU 架构兼容故障',
      likelyLayer: `${input.platform} 系统版本 / CPU 架构层`,
      steps: [
        { target: '核对 CPU 架构', action: '区分 x64 (AMD64) 与 ARM64 (Apple Silicon / Snapdragon / arm64-v8a)', expected: '安装包架构与本机处理器一致', abnormal: '安装报错或启动闪退', next: '使用《客户端适配查询》核对官方发行架构' },
        { target: '核对最低系统版本与运行时', action: '检查是否满足 Windows 10+ / .NET Runtime / macOS 11+ / OpenWrt firewall4 条件', expected: '满足最低系统要求', abnormal: '缺少运行时或旧系统内核不兼容', next: '补齐官方运行时或选择支持当前系统的候选客户端' },
      ],
      recovery: '卸载前先关闭系统代理与 TUN 虚拟网卡，避免残留路由影响正常联网。',
      whenToContactProvider: '若为品牌自研专属客户端在合规系统上闪退，直接向该品牌反馈日志。',
      disclaimer: baseDisclaimer,
    };
  }

  // connection_timeout
  return {
    category: '节点连接超时与间歇断流',
    likelyLayer: input.multiDeviceReproduced === 'yes' ? '本地宽带出口或节点线路层' : '本机代理/DNS/TUN 配置层',
    steps: [
      { target: '多设备交叉验证', action: '同一 Wi-Fi 下换另一台设备或切换手机 4G/5G 热点测试同一节点', expected: '定位问题是单机配置还是本地宽带/节点本身', abnormal: '所有设备跨网络均超时', next: '切换其他地区节点或检查服务商维护公告' },
      { target: '检查系统代理与 TUN 冲突', action: '确认未同时开启多个代理软件，且系统时间准确', expected: '仅运行单一代理客户端且系统时间同步', abnormal: '端口占用或 TLS 握手超时', next: '退出其他代理软件，先关闭 TUN 仅测系统代理' },
      { target: '排查本地 DNS 与防火墙', action: '检查客户端内置 DNS 配置与路由器自定义 DNS 是否冲突', expected: '域名正常解析且无回环', abnormal: 'IP 可通但域名打不开', next: '恢复客户端默认 DNS 配置并刷新本地 DNS 缓存' },
    ],
    recovery: '切勿为排障关闭操作系统核心防火墙或安全防护；可临时关闭代理恢复直连验证本地网络。',
    whenToContactProvider: '多网络多设备同时大面积超时且订阅更新正常时，联系对应服务商。',
    disclaimer: baseDisclaimer,
  };
}

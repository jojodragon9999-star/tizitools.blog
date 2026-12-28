---
pageId: "PIL-10"
title: "Shadowrocket（小火箭）iOS 技术指南：官方商店独立授权、订阅格式兼容、分流实操与软件边界"
seoTitle: "Shadowrocket（小火箭）iOS 完全技术指南（2026）：官方 App Store 获取、协议支持、分流与竞品对比 - 梯子工具"
description: "深度解析 Shadowrocket（小火箭）在 iOS / iPadOS 上的定位与官方 App Store 合规获取路径，明确商业软件授权费与机场服务费完全独立，详述 Base64/SIP008/Clash 转换订阅格式、分流与连通性测试要点、与 Stash/Quantumult X/Surge 5/sing-box 对比，以及面对无订阅专属机场时的现实限制。"
canonicalPath: "/clients/shadowrocket/"
primaryKeyword: "Shadowrocket"
secondaryKeywords:
  - "小火箭 iOS 教程"
  - "Shadowrocket 官方 App Store"
  - "Shadowrocket 订阅格式"
  - "Shadowrocket Stash Surge 对比"
  - "iOS 机场客户端"
primaryIntent: "安全合规获取 Shadowrocket，厘清软件授权与节点服务边界，掌握订阅导入、分流测试与同平台替代选型"
topicLevel: 2
contentGrade: "S+"
committedHanChars: 10000
directAnswer: "Shadowrocket（俗称“小火箭”）是 iOS / iPadOS 平台上生态覆盖最广的商业付费代理客户端（官方 App Store ID：id932747118），从未推出过 Windows 或 Android 版本。获取时必须使用本人合法持有的对应地区官方 Apple ID 在 App Store 正规购买，严禁使用共享账号、破解版或企业签名包。需要明确两点核心边界：一是 Shadowrocket 仅为网络工具软件，其一次性商业授权费与机场套餐费完全独立，购买软件本身不包含任何节点；二是 Shadowrocket 依赖标准第三方订阅链接（支持 Base64、SIP008 及 Clash 转换兼容），若所用机场属于明确不提供订阅链接的专属客户端服务商（据 R01 样本占比 38.24%），则无法直接导入小火箭。"
updatedAt: "2026-12-28"
evidenceIds:
  - "EV-CLIENTS-V20"
  - "EV-BRANDS-V22"
limitations: "App Store 各地区上架状态、软件售价、最低 iOS 系统版本要求及具体新协议支持进度以 Apple App Store 当期应用页面与开发者更新日志为准；本文基于 EV-CLIENTS-V20 与 EV-BRANDS-V22 档案编写，不构成对任何第三方服务商的可用性保证。"
parentTitle: "机场客户端"
parentHref: "/clients/"
relatedTools:
  - title: "客户端平台与内核匹配检测器"
    href: "/tools/client-check/"
  - title: "机场品牌客户端交付方式查询"
    href: "/tools/brand-client/"
  - title: "网络故障与订阅异常诊断器"
    href: "/tools/diagnosis/"
nextSteps:
  - title: "iOS 机场客户端全景专题"
    href: "/clients/ios/"
    desc: "全面对比 iPhone / iPad 平台所有付费与免费开源代理应用。"
  - title: "机场客户端交付方式研究（R01）"
    href: "/research/client-delivery/"
    desc: "查看 34 家样本品牌中 38.24% 不提供订阅链接的实证数据与选型影响。"
  - title: "机场客户端故障排障总览"
    href: "/fix/"
    desc: "解决订阅更新失败、iOS 后台断流、延迟异常与无法连通问题。"
---

在 iPhone 与 iPad 生态中，**Shadowrocket（中文社区俗称“小火箭”）**几乎是新老用户最先接触的代理客户端。它凭借极广的协议兼容度、较低的上手门槛和持续多年的版本维护，成为 iOS 平台事实上的通用标配工具。

然而，围绕 Shadowrocket 也是新手误区与安全雷区最集中的领域——从“误以为买完小火箭就自带翻墙节点”，到“轻信网上免费共享 Apple ID 导致 iPhone 被远程锁机”，再到“买了只支持专属客户端的机场后发现小火箭根本导不进去”。本文围绕技术边界、合规获取、订阅格式、分流实操与竞品对比，给出一份严谨完整的参考指南。

---

## 一、Shadowrocket 的平台定位与官方 App Store 合规获取路径

### 1. 平台定位与“无电脑/安卓版”铁律
- **支持平台**：专为 **iOS / iPadOS** 打造（部分搭载 Apple Silicon M 系列芯片的 Mac 可通过 App Store 兼容运行 iPad 版，但桌面端体验与功能完备度远不如原生 macOS 客户端）。
- **核心防骗提醒**：Shadowrocket **从未发布过 Windows `.exe` 客户端，也从未发布过 Android `.apk` 客户端**。搜索引擎中所有打着“Shadowrocket 电脑版下载”“小火箭安卓官方中文版”旗号的网站，全部属于仿冒引流站或恶意软件分发源。桌面端与安卓端请移步 [机场客户端全景技术指南](/clients/) 选择正规开源工具。

### 2. 官方 App Store 唯一安全获取路径
- **官方商店页面**：`https://apps.apple.com/us/app/shadowrocket/id932747118`
- **核对开发者信息**：在 App Store 搜索下载时，务必核对应用图标、应用 ID（`id932747118`）以及开发者名称（Shadow Launch Technology Limited），警惕名称高度相似（如 `Shadowsocket`、`Shadowrockets`、山寨火箭图标）的付费仿冒软件。
- **严禁触碰的三条安全红线**：
  1. **严禁登录陌生人的“共享已购 Apple ID”**：一旦将共享账号误登进系统“设置 → iCloud”，对方可瞬间通过“查找我的 iPhone”将你的手机远程抹除或锁定勒索；即便仅在 App Store 登录，也面临账号随时被封、应用无法更新的隐患。
  2. **严禁安装来历不明的企业签名包 / 第三方助手破解 IPA**：经过重签名的闭源网络代理软件完全有能力窃取你的机场订阅链接、劫持 HTTPS 流量或植入恶意代码。
  3. **合规路径**：仅使用**本人独立注册并完全掌控密码与双重认证的对应地区官方 Apple ID**，通过 App Store 正规渠道购买下载；如果暂时不想购买商业付费软件，iOS 平台同样有完全免费开源的官方 **sing-box for iOS** 可供替代。

---

## 二、商业软件授权费与机场订阅服务费的完全独立性

这是新手在 App Store 付款后最常产生的误解，必须用最清晰的财务与技术边界加以区分：

| 费用项目 | 收款方 | 购买内容 | 是否互相包含 |
| :--- | :--- | :--- | :--- |
| **Shadowrocket 软件授权费** | Apple App Store / 软件开发者 | Shadowrocket App 本身在当前 Apple ID 下的永久使用权与更新权 | **绝不包含任何代理节点、服务器或流量** |
| **机场订阅服务费** | 第三方机场服务商（或自建 VPS 云厂商） | 代理服务器节点连接凭据与月度/一次性流量配额 | **绝大多数机场不赠送正版 Shadowrocket 授权** |

换言之，Shadowrocket 就像一辆车，而机场订阅（或自建节点）是汽油。单买软件不配节点无法上网；反之，如果换了新的机场服务商，你只需要在 Shadowrocket 里删除旧订阅、导入新订阅，**无需重新购买软件**。

---

## 三、常见传输协议与订阅格式兼容机制

Shadowrocket 采用自研商业网络内核（运行在 iOS `NetworkExtension` 沙盒扩展中），其最大工程优势之一在于对新旧代理协议的“大一统”兼容能力。

### 1. 主流协议覆盖（基于 EV-CLIENTS-V20）
现代版本的 Shadowrocket 原生支持几乎所有主流机场与自建协议：
- **传统经典协议**：Shadowsocks (SS / SS-2022)、VMess、Trojan、SOCKS5、HTTP/HTTPS；
- **现代高性能协议**：VLESS（含 XTLS-Vision 与 Reality）、Hysteria2、TUIC、WireGuard。

### 2. 三大订阅格式支持与差异
在 Shadowrocket 首页右上角点击 `+` → 类型选择 **Subscribe（订阅）**，粘贴机场提供的订阅链接后，它能够兼容多种主流格式：

1. **Base64 通用节点订阅（最常见）**：机场接口返回经 Base64 编码的多行节点 URI（`ss://`、`vmess://`、`vless://`、`trojan://`、`hysteria2://` 等）。优点是解析极快、兼容性最稳；缺点是**纯节点列表本身不包含精细的分流规则**，分流全靠 Shadowrocket 本地加载的“配置（Config）”规则文件决定。
2. **SIP008 JSON 格式**：Shadowsocks 社区标准 JSON 订阅格式，支持携带节点元数据与插件参数。
3. **Clash 订阅转换兼容**：新版 Shadowrocket 已具备一定的 Clash YAML 节点列表解析兼容能力。但需要注意，**它主要提取其中的节点（`proxies`）信息，未必能 100% 原样执行复杂的 Clash Mihomo 策略组（`proxy-groups`）与外部规则集（`rule-providers`）逻辑**。如果你的机场重度依赖复杂 Clash 策略组，在 iOS 上使用原生兼容 Clash YAML 的 **Stash** 往往更贴合原意。

> **排障提示**：若粘贴订阅后提示“解析失败”或导入节点数为 0，先检查机场后台是否提供了“通用 / Shadowrocket 专用订阅链接”，切勿直接复制仅限网页打开的面板地址。

---

## 四、分流配置与连通性测试的工程细节

刚导入节点就急着点连接开关，往往会导致国内软件卡顿、套餐流量暴涨或“测速有延迟却打不开网页”。在 Shadowrocket 中，务必掌握以下三个核心设置：

### 1. 全局路由（Global Routing）模式选择
打开 Shadowrocket 首页的 **全局路由（Global Routing）**，常见有四个选项：
- **配置（Config）—— 日常唯一推荐**：严格按照“配置”标签页中激活的分流规则文件（`.conf`）工作，国内直连、海外走代理，兼顾速度与省流。
- **代理（Proxy）—— 相当于全局模式**：所有流量强制走当前选中的代理节点。**仅限临时排障**，日常常驻会导致微信视频、国内 App 更新、iCloud 照片备份全部消耗机场流量（叠加高倍率节点时尤为致命）。
- **直连（Direct）**：所有流量不经代理，用于对比排查本地宽带/蜂窝网络问题。
- **场景（Scene）**：高级功能，允许根据当前连接的 Wi-Fi SSID 或蜂窝网络自动切换不同的代理策略（例如连公司 Wi-Fi 自动走直连，切 5G 自动走规则代理）。

### 2. 连通性测试（Connectivity Test）的正确解读
点击首页的“连通性测试”后，每个节点右侧会出现绿色毫秒数（如 `120 ms`）或灰色 `超时`：
- **TCPing vs URL Test（CONNECT）**：默认设置下，Shadowrocket 可在“设置 → 延迟测试方法”中选择 `TCP` 或 `CONNECT`（HTTP/HTTPS 真实握手探测）。
  - `TCP` 测速仅测试到节点入口 IP 端口的 TCP 三次握手耗时，**即使节点后端已经断流或鉴权失败，TCP 延迟依然可能显示很低的绿色数字（假通）**；
  - `CONNECT` 测速会通过节点真实请求一次目标测试地址（如 `generate_204`），结果更接近真实可用性，建议优先选用 `CONNECT` 模式排障。
- **避免频繁全量测速**：机场若包含上百个节点，短时间内反复狂点全量测速会产生大量并发握手请求，可能触发机场防滥用风控或短暂拉高设备功耗。

### 3. iOS 内存上限与后台稳定性注意
苹果系统对 iOS 的 VPN 网络扩展进程（`NetworkExtension`）设置了严格的内存天花板（通常在 50MB 左右）。如果加载了包含数十万条去广告规则与超大 GeoSite 列表的臃肿 `.conf` 配置文件，极易在后台触发系统 OOM 强杀，表现为“锁屏几分钟后代理自动断开”。
- **优化建议**：使用精简、维护良好的常规分流规则，避免同时叠加多个巨型去广告模块；在“设置 → 订阅”中按需开启“打开时更新”，保持节点列表与远端同步。

---

## 五、iOS 主流代理客户端横向边界对比

Shadowrocket 并非 iOS 上唯一的选择。结合 `EV-CLIENTS-V20` 客户端档案，下表清晰界定了五款主流 iOS 代理应用的适用边界（更多细节见 [iOS 机场客户端全景专题](/clients/ios/)）：

| 客户端名称 | 授权模式 | 底层内核 / 生态 | 核心强项 | 适用人群与边界 |
| :--- | :--- | :--- | :--- | :--- |
| **Shadowrocket** | 一次性买断（商业付费） | 自研商业内核 | 协议支持最全、价格亲民、全网机场兼容度最高、上手最简单 | **绝大多数 iPhone/iPad 用户的首选主力工具** |
| **Stash** | 一次性买断（商业付费） | Clash 规则兼容商业内核 | 原生完整兼容 Clash YAML、策略组与 Rule-Providers，与桌面端 Clash Verge Rev 无缝衔接 | 习惯 Clash 生态、希望手机与电脑共用同一套 Clash 订阅与分流逻辑的用户 |
| **Quantumult X（圈X）** | 一次性买断（商业付费） | 自研商业内核 | 强大的重写（Rewrite）、脚本自动化与分流策略界面 | 偏好精细规则重写与自动化脚本玩法的进阶用户（注意部分最新协议支持节奏需逐版本核验） |
| **Surge 5** | 商业订阅 / 高价买断 | Surge 商业网络栈 | 行业顶级网络调试工具：深度抓包、MITM、Ponte 异地组网、多场景自动化 | 专业开发者、网络工程师与重度 Apple 全家桶极客用户 |
| **sing-box for iOS (SFI)** | **完全免费开源（GPL-3.0）** | sing-box 原生内核 | 零软件购置成本、代码透明、对最新协议支持极快、内存占用极低 | 具备一定 JSON 配置基础、使用 sing-box 订阅或预算严格受限的用户 |

---

## 六、现实限制：当机场明确不提供订阅链接时，小火箭无法直接导入

在购入 Shadowrocket 或选择机场套餐前，有一条必须提前核实的硬性前提：**Shadowrocket 只能导入标准的第三方订阅链接或单节点 URI**。

根据 TiZi Tools 品牌交付调研（[机场客户端交付方式研究 R01](/research/client-delivery/)，对应证据 `EV-BRANDS-V22`）：
- 在已建档的 **34 家样本机场品牌中，有 13 家（占比 38.24%）明确不提供任何通用第三方订阅链接**，仅允许用户在其自研专属客户端内通过账号密码登录使用。
- 如果你已经购买了这类“纯专属客户端机场”，无论你的 Shadowrocket 是最新版本还是已经花钱买断，**都无法从中复制出可直接导入小火箭的订阅 URL**，也不要轻信任何宣称能“破解提取专属机场订阅”的第三方脚本（既不可靠，也极易导致账号被风控封禁或凭据泄露）。

**购前避坑闭环**：
1. 如果你已经决定长期使用 Shadowrocket（或 Stash / Surge），购买机场套餐前务必先在 [机场品牌客户端交付方式查询](/tools/brand-client/) 中核实该品牌是否明确标注支持第三方通用订阅；
2. 同时可使用 [客户端平台与内核匹配检测器](/tools/client-check/) 确认机场主力协议（如 Hysteria2 / VLESS Reality / Trojan）与你当前 iOS 客户端版本的匹配情况。

---

## 七、常见技术问答（FAQ）

### Q1：Shadowrocket 在国内网络下偶尔提示“订阅更新失败 / 请求超时”怎么办？
常见原因有两个：一是机场的订阅域名在本地网络直连受阻，可以尝试先开启任意一个当前仍可用的旧节点（将全局路由切为代理或确认订阅域名走代理），再去刷新订阅；二是机场官网更换了防失联订阅域名，需登录服务商最新后台重新复制订阅链接并替换旧链接。更多排查步骤见 [故障排障总览](/fix/)。

### Q2：手机换了新 iPhone，之前买过的 Shadowrocket 需要重新花钱吗？
不需要。只要你在新 iPhone 的 App Store 中登录**当初购买 Shadowrocket 的同一个个人 Apple ID**，进入“已购项目（Apps）”即可直接免费重新下载，无需二次付费。

### Q3：为什么 Shadowrocket 连接后，iPhone 状态栏显示了 VPN 图标，但打开外网还是转圈？
请按以下四步快速定位：① 将延迟测试方法切换为 `CONNECT` 重新测速，确认节点并非“假通”；② 检查首页“全局路由”是否误选成了 `直连（Direct）`；③ 检查套餐流量是否已耗尽或到期（刷新订阅查看剩余流量提示）；④ 确认机场节点所用的协议（如 Hysteria2/UDP）在当前校园网或企业 Wi-Fi 下未被防火墙拦截，可尝试切换 5G 蜂窝网络交叉验证。

### Q4：卸载 Shadowrocket 会像电脑端一样导致 iPhone 断网吗？
通常不会。iOS 代理客户端运行在系统托管的 `NetworkExtension` 沙盒框架内，卸载 App 时 iOS 会自动清理其注册的 VPN 配置文件，不会像桌面端那样残留失效的 HTTP 代理注册表。不过，如果你在 iPhone 的“系统设置 → 通用 → VPN 与设备管理”中发现残留配置，手动点击叹号将其移除即可。

### Q5：iPad 或 Apple Silicon Mac 上可以用同一份 Shadowrocket 授权吗？
在同一个已购 Apple ID 下，iPad 可直接免费下载使用 Shadowrocket；搭载 M1/M2/M3/M4 芯片的 Mac 也可在 App Store“iPhone 与 iPad App”栏目中下载兼容运行。但对于 macOS 桌面日常高频使用，仍强烈推荐安装原生桌面端客户端（如 [Clash Verge Rev](/clients/clash-verge-rev/)、Stash Mac 或 Surge Mac），以获得更完善的系统代理、TUN 终端接管与快捷键体验。

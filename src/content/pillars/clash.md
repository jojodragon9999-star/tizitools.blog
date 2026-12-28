---
pageId: "PIL-06"
title: "Clash 教程与 Mihomo (Clash.Meta) 内核全景指南：配置结构、系统代理、TUN 权限与分流架构"
seoTitle: "Clash 教程与 Mihomo 内核完全指南（2026）：YAML 配置、规则分流、系统代理与 TUN 原理 - 梯子工具"
description: "深度解析 Clash 历史演变与 Mihomo (Clash.Meta) 社区接棒脉络，系统讲解图形界面客户端与底层内核解耦、Clash YAML 四大核心区块（proxies/proxy-groups/rules/dns）、系统代理与 TUN 虚拟网卡权限差异、Rule/Global/Direct 流量消耗机制及版本升级排障边界。"
canonicalPath: "/clash/"
primaryKeyword: "Clash教程"
secondaryKeywords:
  - "Mihomo 内核"
  - "Clash.Meta 教程"
  - "Clash YAML 配置结构"
  - "系统代理与 TUN 模式区别"
  - "Clash 规则分流"
primaryIntent: "系统掌握现代 Clash/Mihomo 生态架构、YAML 配置原理、分流模式与跨平台安全维护方法"
topicLevel: 1
contentGrade: "S++"
committedHanChars: 16000
directAnswer: "今天日常口语中的“Clash”已不再指代 2023 年底归档的原始 Clash 核心或 Clash for Windows，而是指以社区活跃内核 Mihomo（原名 Clash.Meta）为底层引擎、以 Clash YAML 为配置标准的整个现代代理生态。使用 Clash 系客户端的核心在于分清三件事：图形外壳（如 Clash Verge Rev、FlClash、Clash Party、CMFA、OpenClash、Nikki）只负责交互管理，真正执行加密与分流的是 Mihomo 内核；系统代理（L7 应用层）无需特权且适合浏览器日常访问，TUN 虚拟网卡（L3 网络层）需管理员或系统服务权限才能接管终端与游戏流量；日常务必保持 Rule（规则模式）以避免 Global 模式叠加高倍率节点造成流量异常损耗。"
updatedAt: "2026-12-28"
evidenceIds:
  - "EV-CLIENTS-V20"
  - "EV-BRANDS-V22"
limitations: "Clash/Mihomo 上游内核与各图形界面客户端版本迭代频繁，部分新 YAML 语法字段（如覆写规则、Fake-IP DNS 选项、QUIC 拥塞控制参数）会随 Mihomo 版本微调；本文基于 EV-CLIENTS-V20 知识库与通用配置规范编写，实操时请以客户端当前内置内核版本及官方文档为准。"
relatedTools:
  - title: "客户端平台与内核匹配检测器"
    href: "/tools/client-check/"
  - title: "网络故障与订阅异常诊断器"
    href: "/tools/diagnosis/"
  - title: "机场品牌客户端交付方式查询"
    href: "/tools/brand-client/"
nextSteps:
  - title: "Clash Verge Rev 桌面端深度指南"
    href: "/clients/clash-verge-rev/"
    desc: "获取官方 GitHub 发布渠道、三端安装包核对、服务模式权限与卸载恢复。"
  - title: "机场客户端全景选型指南"
    href: "/clients/"
    desc: "对比 Mihomo、sing-box 与 Xray-core 三大内核及六大平台架构识别。"
  - title: "订阅导入失败专项排障手册"
    href: "/fix/subscription/import-failed/"
    desc: "逐项排查 YAML 语法报错、User-Agent 不匹配与旧内核协议不兼容。"
---

在中文网络代理生态中，“Clash”是使用频率最高、同时也最容易让新手产生年代错乱的名词。许多人搜索“Clash教程”时，看到的仍是早已停止更新的 Clash for Windows 截图，或者把“Clash 软件”误当成某个单一公司开发的官方产品。

本文将从技术演进脉络出发，完整拆解现代 Clash / Mihomo（Clash.Meta）生态的底层架构：从上游归档与内核接力、六大主流图形前端的定位分工，到 Clash YAML 配置文件的四大核心区块、系统代理与 TUN 虚拟网卡的底层原理和权限边界，再到分流模式对套餐流量的真实影响以及版本升级中的兼容性排障。

---

## 一、Clash 名称演变与上游归档：为什么现在都在讲 Mihomo (Clash.Meta)

要真正用好 Clash 系工具，必须先厘清它的历史断代，否则极易踩中“下载到停更旧软件或仿冒木马包”的陷阱。

### 1. 原始 Clash 核心时代与 2023 年底归档事件
最早的 **Clash** 是由开发者 Dreamacro 使用 Go 语言编写的一款跨平台、基于规则（Rule-based）的代理核心（命令行程序）。它首创了结构清晰、人类可读的 YAML 规则配置体系，随后衍生出一大批广为人知的第三方图形前端，例如 Clash for Windows (CFW)、Clash for Android (CFA)、ClashX 与原版 Clash Verge。

2023 年 11 月，原始 Clash 核心仓库及其多个标志性周边图形项目（CFW、CFA、ClashX、原版 Clash Verge 等）陆续宣布停止维护并归档或删除仓库。这意味着：
- 原始 Clash（以及闭源的 Clash Premium）内核**永久停留在 2023 年的技术快照**；
- 原始内核**不支持**后来全面普及的 VLESS Reality、Hysteria2、TUIC v5、Shadowsocks-2022 等现代传输协议；
- 互联网上至今仍打着“Clash for Windows 2025/2026 最新汉化版”旗号传播的安装包，全部是非官方二次打包文件，存在极高的供应链投毒风险。

### 2. Clash.Meta 到 Mihomo 的社区接力
早在原始 Clash 归档之前，开源社区 **MetaCubeX** 就基于 Clash 代码库维护了一个功能极其活跃的增强分支——**Clash.Meta**。它不仅完整兼容原版 Clash 的 YAML 语法，还率先加入了 VLESS、Hysteria2、TUIC、WireGuard、Sniffer 域名嗅探、Sub-Rules（子规则）以及更灵活的 DNS 分流能力。

在原始 Clash 归档后，为了避免商标与历史名称混淆，Clash.Meta 核心正式更名为 **Mihomo**（仓库路径由 MetaCubeX 社区持续维护）。因此，今天你在各大现代客户端设置里看到的 **Mihomo 内核**，本质上就是 **Clash.Meta 的延续**，也是当前 Clash 生态事实上的统一底层引擎。

> **核心判断标准**：2026 年选择任何 Clash 系客户端，唯一的技术准绳是——**它是否由活跃开源社区维护，且底层运行现代 Mihomo 内核**。完整跨内核对比可参阅 [机场客户端全景技术指南](/clients/)。

---

## 二、图形界面客户端（GUI）与底层内核（Mihomo）的职责边界

初学者常问：“Clash Verge Rev、FlClash、Clash Party、CMFA、OpenClash、Nikki 到底有什么区别？我该装哪一个？”

答案非常直接：**它们的底层代理引擎几乎都是同一个 Mihomo 内核，区别在于“针对什么操作系统”以及“图形外壳的交互架构与扩展能力”。**

| 客户端名称 | 适用平台 | 技术栈 / 形态特点 | 核心适用人群与场景 |
| :--- | :--- | :--- | :--- |
| **[Clash Verge Rev](/clients/clash-verge-rev/)** | Windows / macOS / Linux | 基于 Rust + Tauri，原 Clash Verge 活跃社区分支 | 桌面端最均衡的主力选择，支持覆写脚本（Merge/Script）、系统服务模式与内核切换 |
| **FlClash** | Windows / Android / macOS / Linux | 基于 Flutter 跨端框架，一套 UI 逻辑覆盖桌面与安卓 | 追求多端界面高度一致、轻量直观交互的跨平台用户 |
| **Clash Party**（原 Mihomo Party） | Windows / macOS / Linux | 基于 Electron，内置丰富预设与可视化配置编辑 | 偏好开箱即用、希望用图形面板微调 DNS / TUN / 覆写项的桌面用户 |
| **Clash Meta for Android (CMFA)** | Android | 原生 Android 客户端，由 MetaCubeX 社区维护 | 习惯传统 Clash for Android 交互布局、追求轻量稳定的安卓用户 |
| **OpenClash** | OpenWrt 路由器 | LuCI Web 界面插件，生态最成熟、配置选项极细 | 软路由 / 高性能硬路由用户，需实现全家透明代理与精细规则定制 |
| **Nikki**（原 MihomoTProxy） | OpenWrt 路由器 | 面向现代 OpenWrt（nftables / firewall4）的轻量透明代理插件 | 追求配置简洁、贴合现代 OpenWrt 23.05+/24.x 防火墙架构的路由器用户 |

**内核解耦带来的排障思维**：
- 如果软件**打不开、窗口白屏、托盘图标消失、开机自启失效**，这是 **GUI 外壳层**的问题（例如安装包 CPU 架构选错、缺少 WebView2 运行时或系统权限受限）。
- 如果软件界面正常，但**导入订阅报语法错误、节点延迟测试全超时、某条域名分流不生效**，这几乎都是 **Mihomo 内核层或 YAML 配置文件**的问题。

---

## 三、深度拆解 Clash YAML 配置文件：四大核心区块

无论是机场自动下发的订阅文件，还是你自己编写的本地配置，一份完整的 Clash / Mihomo YAML 文件都由四个核心逻辑区块构成：`proxies`（代理节点）、`proxy-groups`（策略组）、`rules`（分流规则）与 `dns`（域名解析）。理解这四个区块，你就具备了独立排查绝大多数配置异常的能力。

### 1. 基础运行参数（端口与模式）
配置文件顶部通常定义了本地监听端口与全局行为：
```yaml
mixed-port: 7897        # 同时监听 HTTP 与 SOCKS5 的混合本地端口
allow-lan: false        # 是否允许局域网内其他设备连接本机代理端口
mode: rule              # 运行模式：rule（规则）/ global（全局）/ direct（直连）
log-level: info         # 日志级别：silent / error / warning / info / debug
```
- `mixed-port` 是最常见的端口冲突源：如果本机其他程序已占用 `7897`（或老配置里的 `7890`），内核启动会直接失败。
- `allow-lan` 除非你明确要给同一 Wi-Fi 下的手机或游戏机做局域网共享代理，否则在公共 Wi-Fi 下务必保持 `false`。

### 2. `proxies`：真实节点清单
`proxies` 定义了每一台远程代理服务器的连接参数（名称、协议类型、服务器地址、端口、加密与传输层配置）：
```yaml
proxies:
  - name: "HK-Edge-01"
    type: vless
    server: hk01.example.net
    port: 443
    uuid: 00000000-0000-0000-0000-000000000000
    network: tcp
    tls: true
    flow: xtls-rprx-vision
    servername: example.com
    client-fingerprint: chrome
```
**排障要点**：
- 节点名称（`name`）在同一份配置中必须唯一；
- `type` 字段（如 `ss`、`vmess`、`vless`、`trojan`、`hysteria2`、`tuic`）必须被当前客户端内置的 Mihomo 内核支持。如果机场订阅中混入了新版协议参数，而你使用的是停更老软件，内核解析到这一行就会直接报错中止（详见 [订阅导入失败排障手册](/fix/subscription/import-failed/)）。

### 3. `proxy-groups`：策略组（如何调度节点）
`proxy-groups` 把零散的节点组织成逻辑分组，决定流量命中规则后具体交给哪一个节点：

| 策略组类型 (`type`) | 工作机制 | 典型用途 |
| :--- | :--- | :--- |
| **`select`** | 用户手动点选切换 | 主力节点选择组（如“节点选择”“流媒体专用”“AI 服务”） |
| **`url-test`** | 按设定周期自动测速，自动选定延迟最低的可用节点 | “自动选择”组，省去手动切换烦恼 |
| **`fallback`** | 按节点列表顺序依次探测，仅当首位节点不可用时才顺延切换到下一个 | 对出口 IP 稳定性要求极高的场景（避免频繁漂移触发风控） |
| **`load-balance`** | 将并发连接按策略（如一致性哈希或轮询）分摊到多个节点 | 多节点并发下载（注意：极易导致需要固定会话 IP 的网站掉登录） |

> **实操忠告**：对于登录跨境账号、银行、支付或 AI 平台等对出口 IP 一致性敏感的服务，**切勿使用 `load-balance` 或频繁跳动的 `url-test`**，应使用 `select` 锁定单一稳定地区节点，或使用 `fallback` 仅在故障时切备。

### 4. `rules` 与 `rule-providers`：流量分流引擎
`rules` 是一张**自上而下按顺序匹配（First-Match Wins）**的路由决策表。一旦某条请求命中了前面的规则，内核就会立刻执行对应动作，不再继续往下检查：

```yaml
rules:
  - DOMAIN-SUFFIX,local,DIRECT
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  - DOMAIN-SUFFIX,github.com,ProxyGroup
  - DOMAIN-KEYWORD,openai,US-Nodes
  - GEOIP,CN,DIRECT
  - MATCH,ProxyGroup
```
常见规则类型解析：
- **`DOMAIN` / `DOMAIN-SUFFIX` / `DOMAIN-KEYWORD`**：按完整域名、域名后缀或关键词匹配。规则最精准，且在域名阶段即可完成判断，无需触发额外 DNS 解析。
- **`IP-CIDR` / `IP-CIDR6`**：按目标 IP 网段匹配。尾部加上 **`no-resolve`** 非常关键——如果请求本身是域名且前面未命中域名规则，没有 `no-resolve` 会迫使内核在本地先发起一次 DNS 解析去拿 IP，不仅拖慢速度，还可能造成海外域名的 DNS 泄漏。
- **`GEOIP,CN,DIRECT`**：利用 GeoIP 数据库判断目标 IP 是否归属中国大陆，归属则直连。
- **`MATCH`（兜底规则）**：位于列表最末尾，所有前面未命中的流量统一按此规则处理（常见为“黑名单模式”兜底 `DIRECT`，或“白名单模式”兜底 `ProxyGroup`）。
- **`RULE-SET`（配合 `rule-providers`）**：现代 Mihomo 配置广泛采用外部规则集，将成千上万条规则按分类托管为 `.yaml` 或二进制 `.mrs` 文件，大幅减小主配置文件体积并提升匹配性能。

### 5. `dns`：最隐蔽的故障高发区
超过一半的“节点有延迟却打不开网页”或“国内网站加载奇慢”问题，根源都出在 `dns` 区块：

- **`redir-host` 模式**：客户端先向配置的上游 DNS 查询真实 IP，再交给规则引擎。优点是兼容性直观；缺点是容易受到本地 DNS 污染影响，且域名解析耗时增加。
- **`fake-ip` 模式（现代默认主流）**：当本机应用发起域名查询时，Mihomo 瞬间返回一个保留网段的虚拟 IP（如 `198.18.0.1/16`），并在内存中维护“虚拟 IP ↔ 真实域名”映射表；等流量到达内核时，内核直接读取真实域名执行分流规则，若走代理则直接把域名交给远端节点解析（**远程 DNS 解析，彻底杜绝本地 DNS 污染**）。
- **`fake-ip-filter` 的重要性**：部分局域网服务（如打印机、NAS 发现）、NTP 时间同步服务、企业内网域名或特定游戏的 P2P 联机模块无法正确处理 `198.18.x.x` 虚拟 IP。将这类域名加入 `fake-ip-filter` 放行真实解析，是排查 TUN 模式下局域网异常的标准手段。

---

## 四、系统代理（System Proxy）与 TUN 虚拟网卡：原理与权限边界

在桌面端使用 Clash Verge Rev、FlClash 或 Clash Party 时，界面上通常有两个独立开关：**系统代理（System Proxy）**与 **TUN 模式（虚拟网卡）**。理解它们在网络协议栈中的位置，才能避免混用冲突与权限踩坑。

| 对比维度 | 系统代理（System Proxy） | TUN 虚拟网卡模式 |
| :--- | :--- | :--- |
| **OSI 协议栈层级** | 应用层（L7，HTTP / HTTPS / SOCKS5） | 网络层（L3，IP 数据包级接管） |
| **工作原理** | 修改操作系统代理注册表/网络偏好设置，通知遵循系统代理的程序把请求发往 `127.0.0.1:7897` | 在系统中创建一张虚拟网卡并写入默认路由，强行截获所有发出/返回的 TCP 与 UDP IP 数据包 |
| **权限要求** | **普通用户权限即可**，无需管理员/root 提权 | **必须具备高权限**（Windows 管理员或 Service Mode 系统服务；macOS/Linux 需 `sudo` 授权或提权守护进程） |
| **覆盖范围** | Chrome/Edge/Safari 等主流浏览器、支持读取系统代理的桌面软件 | **几乎所有进程**：终端 CLI（git/curl/npm/pip/docker）、不支持系统代理的游戏、UWP 应用与 UDP 流量 |
| **典型风险** | 异常卸载未关闭时，浏览器会残留无效代理地址导致无法上网 | 配置不当或与其他 VPN/加速器共存时，极易引发路由回环、企业内网失联或 DNS 劫持 |

### 1. 权限边界与安全实践
- **按需提权原则**：如果你的日常需求只是浏览器查资料、看视频、使用遵循系统代理的桌面软件，**只开“系统代理”完全足够**，既不需要安装后台特权服务，也不会干扰公司内网或本地虚拟机网段。
- **需要终端或全流量接管时再开 TUN**：如果你在 Windows PowerShell、macOS Terminal 中高频使用 `git`、`curl`、`brew`、`pip` 或需要代理游戏 UDP 流量，再启用 TUN 模式。启用时建议通过客户端官方内置的“服务模式（Service Mode）”完成一次性规范授权，切勿通过关闭操作系统安全组件来绕过权限提示。
- **避免双开冲突**：开启 TUN 模式后，在多数桌面客户端中无需同时开启“系统代理”（部分客户端会自动处理或建议二选一）。如果两者同时开启且端口与路由规则存在重叠，某些应用会出现重复代理或连接延迟倍增。

---

## 五、规则分流（Rule / Global / Direct）对流量消耗的真实影响

机场套餐的计费核心是**经过代理节点转发的双向流量总量（上行 + 下行）乘以节点倍率**。客户端的路由模式设置，直接决定了你每个月流量是“用不完”还是“两天见底”。

1. **Rule（规则模式）—— 日常唯一推荐默认模式**
   - 国内视频平台（B 站、爱奇艺、抖音）、国内网盘、微信/QQ 文件传输、操作系统与手机应用商店国内镜像全部走 `DIRECT`（本地宽带直连），**消耗 0 机场流量**；
   - 仅海外目标域名与未命中直连规则的境外流量走代理节点。
2. **Global（全局模式）—— 仅限临时排障，严禁常驻**
   - 强制将所有公网流量（无论国内外）统统塞进代理节点。
   - **高危耗流场景**：在全局模式下，后台自动触发的 Windows 系统更新、iCloud 照片同步、Steam/Epic 游戏大补丁、国内 4K 直播或网盘下载，全部会绕道境外服务器。如果恰好选了一个 `2x` 或 `3x` 的高倍率专线节点，下载一个 30GB 的游戏更新就会直接扣除 60GB–90GB 套餐流量。
3. **Direct（直连模式）—— 纯排障对照工具**
   - 客户端仍在运行，但所有流量不再经过任何代理节点。当你怀疑“是不是代理导致某个国内网站打不开”时，切到 Direct 模式测试 10 秒即可瞬间完成二分法排障。

> **进阶省流技巧**：在 Mihomo 客户端中，如果发现某个本来应该直连的国内大流量域名（例如公司私有网盘或冷门视频 CDN）被规则误判走了代理，可以在客户端的“连接（Connections）”面板实时查看该连接的命中规则，再通过本地覆写（Override / Merge）添加一条指向 `DIRECT` 的前置规则，而无需每次手动修改机场下发的原始订阅。

---

## 六、版本升级兼容性与合规软件维护排障边界

随着 Mihomo 内核不断迭代，版本升级时常会带来配置语法微调或旧特性废弃。遵循以下维护边界，可以避免“一升级就全挂”的窘境：

### 1. 升级前后的三步保护法
1. **备份本地覆写规则与配置**：在升级客户端主程序或手动切换 Mihomo 内核大版本前，先导出或备份本地自定义的覆写脚本（Merge / Script）与独立规则文件。
2. **核对订阅字段弃用提示**：Mihomo 新版本会逐步淘汰极早期 Clash 遗留的不规范字段（例如部分旧版 DNS 字段或弃用的规则前缀）。若升级后提示配置加载失败，应第一时间打开客户端“日志（Logs）”面板，定位具体报错的行号与关键字，而不是盲目重装软件。
3. **验证内核与外壳版本匹配**：部分桌面客户端同时支持 `Mihomo`（稳定版）与 `Mihomo Alpha`（预览版）内核切换。日常生产环境务必优先选择**稳定版内核**，仅在机场启用了极新协议特性且稳定版尚不支持时，再谨慎评估测试版。

### 2. 常见故障自查路径
遇到问题时，可结合 [网络故障与订阅异常诊断器](/tools/diagnosis/) 与 [故障排障总览](/fix/) 按“从本地到远端”四步定位：
1. **核对系统时间**：确保本机时间与标准网络时间误差在 30 秒以内（时间偏差过大会直接导致 TLS 握手与 VMess 鉴权失败）。
2. **核对订阅能否更新**：若提示 `network error` 或 `403/404`，检查是否开启了已失效的旧代理导致拉取订阅死循环，或机场官网域名已更换。
3. **核对单节点延迟与真实连通性**：客户端测出的延迟仅代表目标测试 URL 的响应耗时；若延迟正常但浏览器打不开，重点检查系统代理是否开启、浏览器是否装有冲突的代理扩展（如 SwitchyOmega 指向了错误端口）以及 DNS 设置。
4. **卸载前恢复网络状态**：任何时候卸载 Clash 系软件，必须先关闭系统代理、关闭 TUN 模式并卸载系统服务，避免残留本地回环代理造成“卸载后断网”。

---

## 七、常见技术问答（FAQ）

### Q1：机场后台只写了“支持 Clash 订阅”，我用 Mihomo 内核的 Clash Verge Rev 或 FlClash 能直接导入吗？
绝大多数情况下完全兼容。Mihomo 向下兼容标准 Clash YAML 语法，且支持更多现代协议。仅当极少数老旧机场面板通过严格校验 `User-Agent` 字符串来下发配置时，可能需要在客户端设置中将订阅请求 `User-Agent` 调整为 `clash.meta` 或 `clash-verge` 后重新拉取。

### Q2：为什么我的机场订阅导入后，节点列表里少了一半，或者直接提示 `unknown proxy type`？
这通常是**内核版本过旧**或**误用了已停更的原始 Clash 客户端**导致的。当机场节点已升级为 VLESS Reality、Hysteria2 或 TUIC，而客户端底层仍是 2023 年之前的旧版 Clash 核心时，内核无法识别新协议类型，就会直接报错或过滤掉这些节点。切换到现代 Mihomo 内核客户端即可解决。

### Q3：我在客户端里测速延迟只有 40ms，为什么打开网页还是转圈或提示无法访问？
延迟测试（URL-Test）是由 Mihomo 内核直接向测速地址发起的，它只能证明“内核到节点”是通的，不能证明“浏览器的流量确实交给了内核”。请依次检查：① 是否开启了系统代理或 TUN 模式；② 浏览器是否被其他代理插件接管了端口；③ 是否处于 `Direct` 直连模式；④ 本地 DNS 是否因 `fake-ip` 与其他 VPN 冲突而失效。

### Q4：家庭路由器装 OpenClash 和在每台电脑手机上装客户端，应该怎么选？
如果家庭成员多、或者有 Apple TV / PS5 / Switch / 智能电视等无法安装代理 App 的设备，在性能达标的 OpenWrt 软路由上部署 OpenClash 或 Nikki 是最省心的集中方案；但如果主要是个人随身携带笔记本和手机外出办公，单机安装 [Clash Verge Rev](/clients/clash-verge-rev/) + 手机端客户端（CMFA / FlClash / Shadowrocket）更灵活，且排障互不牵连。

### Q5：覆写（Override / Merge）功能有什么用？为什么不建议直接编辑下载好的订阅 YAML？
因为机场订阅每次点击“更新”都会**完整覆盖**本地拉取的 YAML 文件，你手动修改的分流规则或 DNS 参数会在下次更新时全部丢失。使用 Clash Verge Rev 等现代客户端提供的 **全局扩展配置（Merge / Script 覆写）** 功能，可以在每次订阅更新后自动将你的自定义规则动态合并进去，做到“订阅随机场更新、个性规则永久保留”。

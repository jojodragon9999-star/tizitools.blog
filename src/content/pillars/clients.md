---
pageId: "PIL-05"
title: "机场客户端全景技术指南：内核、协议、六大平台架构识别与安全选型"
seoTitle: "机场客户端大全与技术选型指南（2026）：Mihomo/sing-box/Xray 内核、六大系统架构与订阅兼容 - 梯子工具"
description: "系统拆解机场客户端软件、底层网络内核（Mihomo、sing-box、Xray-core）、传输协议、订阅格式与服务商交付模式五层架构，覆盖 Windows、Android、iOS、macOS、Linux 与 OpenWrt 架构识别、官方渠道核验、付费授权独立性及安全卸载恢复方法。"
canonicalPath: "/clients/"
primaryKeyword: "机场客户端"
secondaryKeywords:
  - "代理客户端选型"
  - "Mihomo sing-box Xray"
  - "机场订阅格式"
  - "客户端 CPU 架构识别"
  - "自研客户端与第三方订阅"
primaryIntent: "建立代理客户端全栈技术认知，完成跨平台安全下载、架构核对与服务商交付方式匹配"
topicLevel: 1
contentGrade: "S++"
committedHanChars: 18000
directAnswer: "“机场客户端”并非单一程序，而是由“图形界面外壳 + 底层网络内核（Mihomo / sing-box / Xray-core 等）+ 传输协议 + 订阅配置格式 + 机场服务商交付边界”五层协同构成。选型前必须先核对两点：一是服务商是否提供通用第三方订阅（据 TiZi Tools 档案 R01 统计，34 家样本品牌中有 13 家、即 38.24% 明确不提供通用订阅链接，仅限使用其自研专属客户端）；二是当前设备的操作系统版本与 CPU 指令集架构（如 x64、ARM64、arm64-v8a、aarch64）。无论选择免费开源软件还是商业付费应用，软件授权费与机场套餐费始终完全独立，且仅应从官方 GitHub Releases 或官方应用商店获取安装包。"
updatedAt: "2026-12-28"
evidenceIds:
  - "EV-CLIENTS-V20"
  - "EV-BRANDS-V22"
limitations: "客户端维护状态、开源协议与商店上架情况会随上游仓库及应用商店政策动态变化；本文基于 2026-12-22 客户端知识库（EV-CLIENTS-V20，覆盖 6 大平台与 28 款软件档案）及 2026-12-28 品牌样本清单（EV-BRANDS-V22，34 家品牌）编写，实际下载前请以各官方项目 Releases 页面与商店页面当期说明为准。"
relatedTools:
  - title: "客户端平台与内核匹配检测器"
    href: "/tools/client-check/"
  - title: "机场品牌客户端交付方式查询"
    href: "/tools/brand-client/"
  - title: "网络故障与订阅异常诊断器"
    href: "/tools/diagnosis/"
nextSteps:
  - title: "Clash 教程与 Mihomo 内核架构深解"
    href: "/clash/"
    desc: "厘清 Clash 历史演变、YAML 配置结构、系统代理与 TUN 权限边界。"
  - title: "Clash Verge Rev 桌面端权威指南"
    href: "/clients/clash-verge-rev/"
    desc: "Windows / macOS / Linux 三端官方渠道核验、内核切换与故障恢复。"
  - title: "Shadowrocket（小火箭）iOS 技术指南"
    href: "/clients/shadowrocket/"
    desc: "官方 App Store 独立授权、订阅格式兼容与无法导入专属机场的边界说明。"
---

在代理网络日常使用与工程排障中，大量“导入失败”“节点全红”“软件闪退”或“卸载后断网”的问题，根源并不在于线路质量本身，而在于使用者将**客户端图形外壳、底层代理内核、网络传输协议、订阅文件格式、机场服务商账户**这五个彼此独立的层级混为一谈。

本指南以 TiZi Tools 客户端知识库（`EV-CLIENTS-V20`，覆盖 6 大操作系统与 28 款常见软件档案）和品牌交付样本（`EV-BRANDS-V22`，34 家样本品牌）为事实基准，系统建立“机场客户端”的五层技术心智模型，并逐一给出操作系统与 CPU 架构识别方法、官方发布渠道核验清单、历史归档项目与现代维护分支的辨析、自研专属客户端与通用第三方订阅的交付差异，以及软件独立授权与卸载恢复规范。

---

## 一、机场客户端的五层技术架构：为什么“下对软件”不等于“能连上”

很多新手误以为“下载一个代理软件，把任何机场的链接粘进去就能用”。从软件工程视角看，一次成功的代理连接必须同时满足五个层级的对齐，任何一层断链都会导致配置无法解析或流量无法转发。

| 层级 | 技术实体 | 核心职责 | 常见代表 | 典型不匹配报错 |
| :--- | :--- | :--- | :--- | :--- |
| **L1 交付层** | 机场服务商 / 节点提供方 | 提供服务器资源、鉴权凭据与配置下发方式 | 通用订阅型机场、自研客户端专属型机场 | 服务商不提供订阅链接，第三方软件无从导入 |
| **L2 格式层** | 订阅格式与配置文件规范 | 将节点列表、分组与分流规则序列化为文本 | Clash YAML、sing-box JSON、Base64 URI、SIP008、Surge Conf | `unsupported format`、`yaml unmarshal error` |
| **L3 协议层** | 代理传输与加密协议 | 定义客户端与服务端之间的握手、加密与拥塞控制 | VLESS、VMess、Trojan、Shadowsocks、Hysteria2、TUIC | 老旧内核不认识 `hysteria2` 或 `vless-reality` 字段 |
| **L4 内核层** | 代理核心引擎（Core） | 真正执行流量监听、路由匹配、DNS 解析与加密封装 | Mihomo (Clash.Meta)、sing-box、Xray-core、商业自研内核 | 内核版本过旧导致新协议字段解析崩溃 |
| **L5 外壳层** | 图形界面客户端（GUI） | 提供节点切换界面、托盘控制、订阅管理与系统代理挂载 | Clash Verge Rev、FlClash、v2rayN、Shadowrocket、OpenClash | GUI 架构选错导致程序无法启动或权限不足 |

### 1. 客户端外壳（GUI）与底层内核（Core）的解耦关系

在桌面端（Windows / macOS / Linux）与路由器端（OpenWrt），绝大多数开源代理客户端都采用**“前后端分离 / 外壳调用内核”**的架构：

- **图形外壳（GUI）**负责渲染窗口、编辑订阅、管理开机自启、调用操作系统接口修改系统代理或拉起虚拟网卡服务。它本身并不直接加密网络数据包。
- **底层内核（Core）**通常是一个独立的命令行二进制文件（例如 `mihomo.exe`、`xray`、`sing-box`），由图形外壳在后台作为子进程或系统服务启动，并通过本地回环端口（如 HTTP/SOCKS5 混合端口 `7897`、`10808`）或 TUN 虚拟网卡接管流量。

这一解耦设计解释了两个极为常见的现象：
1. **换了界面，协议能力却没变**：如果两款不同的软件底层调用的是同一版本的 Mihomo 内核，它们对传输协议的支持范围、分流规则语法以及性能上限几乎完全一致；差异主要体现在内存占用、界面交互、配置覆写（Override）能力与系统服务稳定性上。
2. **界面没换，升级内核就能支持新协议**：例如在 [Clash Verge Rev](/clients/clash-verge-rev/) 或 v2rayN 中，即便主程序版本不变，只要底层替换或更新了对应版本的 Mihomo、sing-box 或 Xray-core，即可获得新协议字段的解析能力。

而在 iOS / iPadOS 平台上，由于苹果系统禁止 App 在运行时动态下载和执行外部二进制可执行文件，商业客户端（如 [Shadowrocket](/clients/shadowrocket/)、Stash、Quantumult X、Surge 5）通常将自研网络引擎直接静态编译进 App 的 `NetworkExtension`（Packet Tunnel Provider）进程中；开源的 sing-box for iOS 则是将 sing-box 内核静态嵌入扩展进程。

### 2. 三大主流开源内核的技术定位对比

当前跨平台生态中，绝大多数开源机场客户端围绕三大现代内核展开演进：

| 内核名称 | 技术渊源与维护生态 | 原生配置格式 | 核心优势 | 典型代表客户端 |
| :--- | :--- | :--- | :--- | :--- |
| **Mihomo (Clash.Meta)** | 原 Clash 归档后的社区主流继承分支，由 MetaCubeX 社区维护 | Clash YAML | 规则集（Rule-Providers）生态最庞大、代理组策略丰富（URLTest / Fallback / LoadBalance）、几乎所有提供通用订阅的机场均默认输出 Clash 格式 | [Clash Verge Rev](/clients/clash-verge-rev/)、FlClash、Clash Party、Clash Meta for Android、OpenClash、Nikki |
| **sing-box** | 由 SagerNet 团队从零构建的通用代理平台 | sing-box JSON | 架构极其现代、内存占用控制优秀、原生覆盖全平台（含官方 iOS/macOS/Android 客户端）、对 Hysteria2 / TUIC / VLESS Reality / WireGuard 等协议支持极快 | sing-box 官方全端、Hiddify、Karing、NekoBox、PassWall2 |
| **Xray-core** | 源自 V2Ray 生态，XTLS 社区主导演进 | Xray JSON | VLESS 与 Reality 协议的发源地与参考实现，抗探测与底层传输层（Vision / gRPC / WebSocket / SplitHTTP）特性最先落地 | v2rayN、v2rayNG、v2rayA、PassWall2 |

> **工程建议**：对于普通多端用户，若所用服务商标准输出 Clash 订阅，以 Mihomo 内核为主轴的客户端组合上手门槛最低（详见 [Clash 教程与内核全解](/clash/)）；若同时需要极简内存占用、原生全端一致体验或自建 VLESS Reality / Hysteria2 节点，sing-box 与 Xray-core 生态更具优势。

### 3. 主流传输协议简析：为什么老软件读不出新节点

传输协议位于 L3，决定了数据包在公网上的封装特征与传输效率。客户端内核必须实现服务端所使用的同款协议，才能完成握手：

- **Shadowsocks (SS / SS-2022)**：经典的轻量流加密与 AEAD 加密协议。早期版本（如 AEAD）几乎被所有新旧客户端支持，但现代 `2022-blake3-aes-128-gcm` 等 SS-2022 加密套件需要 Mihomo、sing-box 或较新版本商业客户端才能解析。
- **VMess**：V2Ray 早期主力协议，依赖时间同步（客户端与服务端系统时间误差通常不能超过 90 秒，否则鉴权必然失败）。
- **VLESS（含 XTLS-Vision / Reality）**：轻量化无内置加密层（依赖外层 TLS 或 Reality）的现代协议。**大量早已停更的历史客户端不支持 VLESS 或 Reality 参数**，强行导入会出现节点缺失或直接报错。
- **Trojan**：模仿标准 HTTPS/TLS 流量的经典协议，兼容性极广，几乎所有主流现代客户端与 iOS 商业软件均原生支持。
- **Hysteria2 / TUIC**：基于 QUIC（UDP）的新一代高速传输协议，在丢包率较高的跨境弱网环境下吞吐量表现突出。但它们对内核版本要求严格，且部分校园网、企业内网或运营商存在 UDP QoS 限速策略，可能导致连上后延迟极低却无法打开网页。

### 4. 订阅格式与 User-Agent 识别机制

订阅链接（Subscription URL）本质上是一个返回纯文本配置数据的 HTTPS 接口。同一个机场的同一个订阅链接，之所以能在 [Clash Verge Rev](/clients/clash-verge-rev/) 里拿到 YAML、在 v2rayNG 里拿到 Base64、在 [Shadowrocket](/clients/shadowrocket/) 里拿到兼容节点列表，是因为绝大多数机场面板在服务端实现了 **HTTP `User-Agent` 识别机制**（或通过 URL 参数如 `?flag=clash`、`?flag=meta` 区分）：

- 当客户端发起订阅拉取请求时，会在 HTTP 请求头中附带自身的 `User-Agent`（例如 `clash-verge/v2.x`、`mihomo`、`Shadowrocket`、`v2rayNG`）。
- 机场后端根据该标识动态下发对应的配置格式：面向 Mihomo 客户端下发包含 `proxies`、`proxy-groups`、`rules` 的完整 Clash YAML；面向 v2rayN/v2rayNG 下发 Base64 编码的 URI 列表（`ss://`、`vmess://`、`vless://`、`trojan://`）。
- **排障关键点**：如果某款新锐客户端的默认 `User-Agent` 未被老旧机场面板识别，面板可能会回退下发 Base64 文本给一个只认 YAML 的软件，从而直接触发“YAML 解析失败”。此时在客户端设置中调整订阅请求 `User-Agent`（例如设为 `clash.meta`），或联系机场确认其支持的格式参数，往往即可定位原因。

---

## 二、自研专属客户端 vs 通用第三方订阅：购前必须核查的交付分水岭

在挑选机场客户端之前，最容易被忽略、却最具决定性的前提是：**你所使用的机场服务商，究竟允不允许接入第三方客户端？**

根据 TiZi Tools 品牌档案清单（`EV-BRANDS-V22`，研究专题 R01）对 34 家样本机场交付方式的核查统计：

- **明确不提供通用第三方订阅链接的品牌达 13 家，占比高达 38.24%**。这类服务商通常只提供其自主封装或深度定制的“专属客户端”（覆盖部分或全部常见平台），用户通过账号密码在专属客户端内登录即可拉取线路，后台不暴露任何可复制的 Clash / V2Ray / Shadowrocket 订阅 URL。
- 其余提供通用第三方订阅链接的服务商，又分为“同时提供专属客户端与第三方订阅”以及“仅提供标准订阅链接、依赖用户自行安装开源或商业客户端”两类。

### 两种交付模式的核心工程差异

| 对比维度 | 自研专属客户端模式（样本占比 38.24%） | 通用第三方订阅模式 |
| :--- | :--- | :--- |
| **上手门槛** | 极低：下载服务商安装包，输入账号密码即可连接 | 中等：需自行核对系统架构、安装第三方客户端并导入订阅 |
| **跨软件自由度** | 极低：无法导入 [Clash Verge Rev](/clients/clash-verge-rev/)、[Shadowrocket](/clients/shadowrocket/)、OpenClash 等通用工具 | 极高：可按需自由搭配各平台体验最好的开源或商业客户端 |
| **路由器 / Linux / 特殊设备支持** | 通常受限：多数专属客户端仅覆盖 Windows/macOS/Android/iOS，缺乏 OpenWrt 或无桌面 Linux 支持 | 极佳：支持 OpenWrt 旁路网关、Linux CLI、Apple TV 等扩展场景 |
| **自定义分流与覆写能力** | 弱：规则通常由服务端锁定，难以针对企业内网或特定开发工具做精细分流 | 强：支持本地规则覆写、自定义 DNS、脚本分流与多机场订阅合并 |
| **透明性与审计边界** | 闭源黑盒为主，用户无法审查本地网络代理行为与权限请求 | 开源客户端（GPL/MIT）代码公开可查；商业软件经由官方商店审核分发 |

> **实操提示**：如果你已经拥有 iOS 的 Shadowrocket、macOS 的 Surge，或者计划在家庭 OpenWrt 软路由上部署 OpenClash，**务必在购买套餐前通过 [机场品牌客户端交付方式查询工具](/tools/brand-client/) 核实目标品牌是否明确提供第三方订阅链接**。一旦服务商仅支持专属客户端，任何第三方订阅转换工具都无法凭空提取受保护的专属线路。

---

## 三、六大操作系统与 CPU 架构精准识别指南

根据 `EV-CLIENTS-V20` 知识库中常见安装故障的归因统计，**“操作系统版本不达标”与“CPU 指令集架构选错”**是导致安装包双击闪退、无法打开或提示“此应用无法在你的电脑上运行”的首要原因。在 GitHub Releases 页面面对十几个不同后缀的安装包时，你必须先确认设备的真实架构。

你可以使用本地 [客户端平台与内核匹配检测器](/tools/client-check/) 快速筛选候选软件，同时结合下表在各系统内完成精准核对。

### 1. Windows 平台（详情见 [Windows 机场客户端专题](/clients/windows/)）

Windows 桌面端目前主流存在两种 64 位架构，以及日渐稀少的 32 位遗留系统：

- **`x64`（又称 `amd64` / `x86_64`）**：覆盖绝大多数 Intel（酷睿 i3/i5/i7/i9、Ultra）与 AMD（锐龙 Ryzen）处理器的台式机和笔记本。**约 95% 以上 Windows 用户的正确选择**。
- **`arm64`（又称 `aarch64`）**：搭载高通骁龙（Snapdragon X Elite / Plus / 8cx）等 ARM 处理器的 Windows on ARM 轻薄本（如部分 Surface Pro/Laptop）。
- **`x86` / `ia32`**：老旧 32 位 Windows 系统。现代多数基于 Tauri / Electron 的新客户端已停止提供 32 位构建。

**如何快速查询 Windows 架构**：
打开“设置 → 系统 → 系统信息”，查看“系统类型”字段（例如“64 位操作系统，基于 x64 的处理器”即对应 `x64`）；或在 PowerShell 中运行：
```powershell
$env:PROCESSOR_ARCHITECTURE
```
返回 `AMD64` 即对应 `x64` 安装包；返回 `ARM64` 则必须下载 `arm64` 安装包。

**安装包形态区分**：
- `setup.exe` / `.msi`：标准安装版，自动写入卸载项与开始菜单，且更便于安装系统服务以支持 TUN 虚拟网卡模式。
- `portable.zip` / 免安装绿色版：解压即用，适合 U 盘携带或多版本并存，但在开启 TUN 模式时往往需要以管理员身份运行或手动授权。
- **系统门槛**：现代主流桌面端（如 Clash Verge Rev、v2rayN、FlClash、Clash Party）普遍要求 **Windows 10（1809+）或 Windows 11**，且部分软件（如 v2rayN）依赖 `.NET Desktop Runtime` 或 WebView2 运行时。

### 2. macOS 平台（详情见 [macOS 机场客户端专题](/clients/macos/)）

macOS 的架构分野非常清晰，取决于 Mac 搭载的是苹果自研芯片还是早期英特尔芯片：

- **`aarch64` / `arm64` / `Apple Silicon`**：所有搭载 **M1、M2、M3、M4 系列芯片**的 MacBook、iMac、Mac mini 与 Mac Studio。
- **`x64` / `x86_64` / `Intel`**：2020 年及之前发布、搭载 **Intel 处理器**的 Mac。
- **`universal`**：通用二进制包，同时内嵌 `arm64` 与 `x64` 两套代码，体积较大但两种 Mac 均可原生运行。

**如何快速查询 macOS 架构**：
点击屏幕左上角苹果图标 `` → “关于本机”，芯片一栏显示 `Apple M1/M2/M3/M4` 即选 `aarch64` / `arm64`；显示 `Intel` 即选 `x64` / `intel`。也可在终端执行 `uname -m`，返回 `arm64` 为 Apple Silicon，返回 `x86_64` 为 Intel。

**合规安全提示**：macOS 拥有严格的 Gatekeeper 与公证（Notarization）机制。对于从 GitHub 官方 Releases 下载的开源软件，若因开发者未购买苹果商业签名证书而提示“无法验证开发者”，应仅在**彻底核对仓库地址与哈希校验值确认文件来自官方后**，通过“系统设置 → 隐私与安全性”针对单个应用点击“仍要打开”。**严禁通过终端全局关闭 SIP（System Integrity Protection）或永久禁用 Gatekeeper（`spctl --master-disable`）**，以免暴露整机安全边界。

### 3. Android 平台（详情见 [Android 机场客户端专题](/clients/android/)）

Android 生态的 APK 文件通常按 ABI（应用程序二进制接口）分包：

- **`arm64-v8a`**：2018 年之后发布的绝大多数主流 64 位安卓手机与平板（骁龙、天玑、麒麟、Exynos 等现代 SoC）均属此架构。安装专属 `arm64-v8a` 包体最小、运行效率最高。
- **`armeabi-v7a`**：较早期的 32 位安卓老设备或极低端入门机型、部分老旧电视盒子。
- **`x86_64`**：安卓模拟器（运行在 Intel/AMD 电脑上）或极少数 x86 架构平板。
- **`universal`**：全架构合集包，体积较大（通常把多个架构的 `.so` 动态库都打进同一个 APK），在不确定手机架构时作为兜底选项。

**重要机制说明**：Android 代理客户端（如 v2rayNG、Clash Meta for Android、FlClash、NekoBox、sing-box for Android）均通过系统标准 `VpnService` API 建立本地虚拟隧道接管流量。Android 系统同一时间只允许**一个**应用占用 `VpnService` 通道，因此不能同时开启两个代理软件或“代理软件 + 广告拦截本地 VPN”，后启动者会强制顶掉前者。

### 4. iOS / iPadOS 平台（详情见 [iOS 机场客户端专题](/clients/ios/)）

所有现代 iPhone 与 iPad 均统一采用 `arm64` 架构，且软件分发受苹果 App Store 沙盒严格管控，用户无需在安装时手动挑选 CPU 架构，但必须关注以下三个现实约束：

1. **官方商店区域可用性**：代理类网络工具在部分地区 App Store 未上架，必须通过**本人合法注册并持有的对应地区官方 Apple ID** 在 App Store 获取。**严禁使用网络公开的“共享付费账号”登录 iCloud 或商店**，也严禁使用来历不明的企业签名包或第三方破解 IPA，详见本文第六节与 [Shadowrocket 深度指南](/clients/shadowrocket/)。
2. **网络扩展内存上限**：iOS 系统对 `NetworkExtension`（Packet Tunnel Provider）进程施加了严格的内存硬限制（通常在数十 MB 级别）。若导入包含数十万条冗余规则的超大订阅配置，极易触发系统 OOM（内存溢出）导致后台频繁断流。
3. **系统版本要求**：主流商业与开源客户端（Shadowrocket、Stash、Quantumult X、Surge 5、sing-box for iOS、Streisand）通常要求 iOS 12 至 iOS 15 及以上，旧设备需提前核对 App Store 页面当期兼容性声明。

### 5. Linux 桌面与服务器平台（详情见 [Linux 机场客户端专题](/clients/linux/)）

Linux 环境分为桌面图形界面（Desktop）与无界面服务器/终端（Headless CLI）两类场景：

- **包格式区分**：
  - `.deb`：适用于 Debian、Ubuntu、Linux Mint、Pop!_OS 等 Debian 系发行版。
  - `.rpm`：适用于 Fedora、RHEL、CentOS Stream、openSUSE 等 Red Hat 系发行版。
  - `.AppImage`：跨发行版便携格式，赋予可执行权限即可运行（部分新系统需安装 `libfuse2`）。
  - **包管理器 / AUR / Docker**：Arch Linux 用户可通过 AUR 获取；服务器或局域网共享环境常用 `v2rayA`（提供 Web UI）或直接以 `systemd` / Docker 托管 `mihomo` / `sing-box` 内核二进制文件。
- **架构查询**：终端运行 `uname -m`，`x86_64` 对应 `amd64`/`x64`，`aarch64` 对应 `arm64`（如树莓派 4/5、ARM 云主机）。此外还需留意 C 标准库差异（主流桌面发行版为 `glibc`，Alpine Linux 等极简容器为 `musl`）。

### 6. OpenWrt 路由器与旁路网关平台（详情见 [OpenWrt 机场客户端专题](/clients/openwrt/)）

在软路由或硬路由上部署代理客户端（如 **OpenClash**、**PassWall2**、**Nikki / MihomoTProxy**、**HomeProxy**），可以实现局域网内电视、游戏机（PS5/Switch/Xbox）等无法安装客户端设备的透明代理，但技术门槛显著高于单机端：

- **CPU 架构极为碎片化**：必须通过 SSH 登录路由器执行 `opkg print-architecture` 或 `uname -m` 确认架构，常见包括 `x86_64`（工控软路由）、`aarch64_cortex-a53` / `aarch64_generic`（红米 AX6000、友善 R2S/R4S/R5S 等 ARM64 路由器）、`mipsel_24kc`（老旧 MT7621 硬路由）与 `armv7` 等。
- **防火墙后端差异**：OpenWrt 22.03 及之后版本已从传统的 `iptables` 全面转向 `nftables`（`firewall4`）。安装路由器插件前必须核对插件版本与当前固件防火墙内核是否匹配，否则透明代理转发规则无法生效，甚至会导致全屋断网。
- **闪存与内存容量**：硬路由如果可用闪存不足 32MB 或内存不足 256MB，强行安装 OpenClash 加完整 GeoIP/GeoSite 数据库极易撑爆空间或引发路由器重启。

---

## 四、官方发布渠道核验与供应链安全红线

代理客户端拥有截获设备全部明文或加密网络请求的极高权限——一旦安装了被恶意篡改的“李鬼安装包”，攻击者不仅能窃取你的机场订阅链接、篡改分流规则劫持金融与交易站点流量，还可能植入木马持久化驻留系统。

### 1. 识别“李鬼官网”的四大高危信号

搜索引擎中充斥着大量以“Clash 中文网”“Shadowrocket 电脑版下载”“v2rayN 官方最新版”命名的仿冒站点。请牢记以下判断原则：

1. **绝大多数开源代理客户端没有商业中文官网**：它们的唯一权威发布源是 **GitHub 官方仓库的 Releases 页面**（或对应的 F-Droid / Google Play / App Store 官方条目）。
2. **警惕“不存在的跨平台版本”**：例如 [Shadowrocket](/clients/shadowrocket/) 是纯 iOS/iPadOS（及部分 Apple Silicon Mac 兼容运行）商业软件，**从未推出过 Windows `.exe` 或 Android `.apk` 版本**。任何提供“小火箭电脑版安装包”的网页，100% 属于捆绑推广或恶意软件。
3. **核对 GitHub 组织名与仓库路径**：不要只看仓库名称，必须逐字符核对 `github.com/<组织名>/<仓库名>`。例如 Clash Verge Rev 的官方仓库为 `clash-verge-rev/clash-verge-rev`，v2rayN 为 `2dust/v2rayN`，FlClash 为 `chen08209/FlClash`，sing-box 为 `SagerNet/sing-box`。
4. **拒绝网盘搬运与群文件压缩包**：切勿直接运行陌生社群、论坛附件或第三方下载站提供的“已集成节点绿色整合包”。

### 2. 主流开源与商业客户端官方渠道速查表（基于 EV-CLIENTS-V20）

| 客户端名称 | 适用平台 | 底层内核 | 官方权威发布源 | 授权性质 |
| :--- | :--- | :--- | :--- | :--- |
| **Clash Verge Rev** | Win / macOS / Linux | Mihomo | `github.com/clash-verge-rev/clash-verge-rev` | 免费开源 (GPL-3.0) |
| **FlClash** | Win / Android / macOS / Linux | Mihomo | `github.com/chen08209/FlClash` | 免费开源 (GPL-3.0) |
| **Clash Party** | Win / macOS / Linux | Mihomo | `github.com/mihomo-party-org/clash-party` | 免费开源 (GPL-3.0) |
| **v2rayN** | Win / macOS / Linux | Xray / sing-box / Mihomo | `github.com/2dust/v2rayN` | 免费开源 (GPL-3.0) |
| **v2rayNG** | Android | Xray-core | `github.com/2dust/v2rayNG` / Google Play | 免费开源 (GPL-3.0) |
| **Clash Meta for Android** | Android | Mihomo | `github.com/MetaCubeX/ClashMetaForAndroid` | 免费开源 (GPL-3.0) |
| **sing-box 官方客户端** | 全平台 (SFA/SFI/SFM/CLI) | sing-box | `github.com/SagerNet/sing-box` / App Store | 免费开源 (GPL-3.0) |
| **Hiddify** | 全平台 | sing-box | `github.com/hiddify/hiddify-app` | 免费开源 (GPL-3.0) |
| **OpenClash** | OpenWrt | Mihomo | `github.com/vernesong/OpenClash` | 免费开源 (GPL-3.0) |
| **PassWall2** | OpenWrt | Xray / sing-box | `github.com/xiaorouji/openwrt-passwall2` | 免费开源 (MIT) |
| **Shadowrocket** | iOS / iPadOS | 自研商业内核 | App Store (`id932747118`) | 商业付费独立授权 |
| **Stash** | iOS / iPadOS / macOS | Clash 兼容商业内核 | App Store (`id1596063349`) / `stash.wiki` | 商业付费独立授权 |
| **Quantumult X** | iOS / iPadOS | 自研商业内核 | App Store (`id1443988620`) | 商业付费独立授权 |
| **Surge 5 / Surge Mac** | iOS / macOS | Surge 商业网络栈 | App Store (`id1442620678`) / `nssurge.com` | 商业付费独立授权 |

### 3. 下载后校验习惯

对于桌面端与路由器端下载的二进制安装包，推荐养成核对 SHA-256 校验值的习惯（若官方 Release 附带 `checksums.txt` 或 `.sha256` 文件）：
- **Windows PowerShell**：`Get-FileHash .\安装包文件名 -Algorithm SHA256`
- **macOS / Linux**：`shasum -a 256 安装包文件名` 或 `sha256sum 安装包文件名`

比对输出字符串与官方发布页完全一致后再执行安装，能从根本上杜绝下载链路劫持与文件损坏。

---

## 五、历史停更客户端与现代活跃维护分支的清晰边界

代理软件生态迭代极快。2023 年底原版 Clash 核心及其周边多个标志性项目集中归档后，网络上大量陈旧教程仍在推荐早已停止维护的旧软件。继续使用已归档客户端，不仅意味着**无法解析 VLESS Reality、Hysteria2、TUIC 等现代协议**，还可能暴露在未修复的本地权限漏洞或 DNS 泄漏风险之中。

| 历史停更 / 归档项目 | 历史地位 | 当前风险与局限 | 现代推荐替代路线 |
| :--- | :--- | :--- | :--- |
| **Clash for Windows (CFW)** | 曾经最普及的桌面端 Clash 客户端（已于 2023 年底停更删库） | 官网与原仓库已不存在；网上流传的“新版 CFW”极易混入木马；旧内核不支持新协议 | [Clash Verge Rev](/clients/clash-verge-rev/)、FlClash、Clash Party |
| **Clash for Android (CFA)** | 曾经主流的安卓 Clash 客户端（已停更） | 内核停留在老版本，缺乏对 Hysteria2 / VLESS 等新协议与新安卓版本的适配 | Clash Meta for Android (CMFA)、FlClash、v2rayNG |
| **原版 Clash Verge** | 早期基于 Tauri 的轻量化 Clash 桌面端（已归档） | 上游停止维护，与新版 Mihomo 内核特性脱节 | [Clash Verge Rev](/clients/clash-verge-rev/)（社区活跃接力分支） |
| **ClashX / ClashX Pro** | 早期 macOS 经典客户端（已停更） | 停止安全更新与新协议适配，Apple Silicon 新系统兼容性下降 | Clash Verge Rev、FlClash、Clash Party、Stash、Surge Mac |
| **ShadowsocksR (SSR) / 传统 SS 原版客户端** | 早期单协议客户端 | 仅支持过时协议，缺乏现代规则分流与抗探测传输能力 | v2rayN / v2rayNG、Mihomo 系或 sing-box 系全协议客户端 |
| **Potatso / 部分早期 iOS 轻量免费工具** | 早期 iOS 简易代理应用 | 新协议与新订阅格式支持残缺，维护状态不确定 | [Shadowrocket](/clients/shadowrocket/)、Stash、sing-box for iOS |

> **迁移原则**：只要看到教程推荐下载“Clash for Windows 汉化破解版”或“原版 Clash for Android”，请立刻停止操作，直接切换至基于 **Mihomo**、**sing-box** 或 **Xray-core** 的现代活跃维护分支。

---

## 六、商业软件授权费与机场服务费的独立性

在 iOS / macOS 生态中，新手最常产生的一个付费误区是：“我花了钱买了 Shadowrocket 或 Surge，为什么里面没有节点、连不上网？”

必须明确一个核心商业与技术边界：

1. **软件授权费 ≠ 代理服务费**：Shadowrocket、Stash、Quantumult X、Surge 5 / Surge Mac 均为**纯粹的网络工具软件**，开发者只向用户出售软件本身的使用授权（一次买断或商业订阅），**绝不内置也不售卖任何代理节点或跨境流量**。
2. **机场套餐费单独向服务商结算**：你购买的机场套餐只是服务器节点与流量配额的使用权。即使你买的是昂贵的商业客户端，仍需另外配置合法来源的节点订阅；反之，如果你使用的是 Windows / Android / Linux / OpenWrt，绝大多数顶级开源客户端完全免费，只需承担节点服务本身或自建服务器的成本。
3. **坚决远离共享账号与破解版**：部分商家或论坛以“免费提供已购小火箭 Apple ID”为噱头引流。在个人 iPhone 上登录陌生人的 Apple ID 存在极高的**设备锁机勒索（通过查找我的 iPhone 远程锁定）、通讯录/相册云同步隐私泄露以及应用无法正常更新**的风险。请务必使用本人独立账号从官方 App Store 正规购买，或选择官方免费开源的 sing-box for iOS。

---

## 七、多设备并发限制、流量倍率与卸载恢复注意事项

客户端安装完成并成功导入订阅后，日常运维中还有三个高频工程细节容易引发意外断网或套餐异常消耗。

### 1. 设备并发限制（Device Limit）与“在线 IP 数”误判

许多机场套餐标注了“限制同时在线设备数（如 3 台 / 5 台）”或“不限设备数”。需要注意的是，机场服务端通常无法直接读取你设备的硬件序列号，而是通过**同一时间窗口内并发连接的来源公网 IP 数量**或**连接特征**来估算在线设备数：

- **局域网共享与 NAT**：家庭宽带下手机、电脑、平板连接同一个路由器 Wi-Fi，对外共享同一个公网 IP，通常只计为 1 个出口 IP；但如果手机切到 5G 移动网络、电脑连公司宽带、家里开着 OpenWrt 软路由，就可能同时产生 3 个公网 IP。
- **路由器部署的特殊性**：在 OpenWrt 路由器上运行 OpenClash 后，局域网内所有设备经由路由器统一出口连接机场，通常仅占用 1 个 IP 计数，但高并发连接数（如 BT/PT 下载误走代理）仍可能触发服务商的防滥用风控。
- **避免共享订阅链接**：将个人订阅链接发给他人使用，极易触发并发 IP 超限导致节点被临时封禁或账号重置。

### 2. 分流模式对流量配额的隐性影响

绝大多数现代客户端提供三种核心路由模式：
- **规则模式（Rule）**：依据规则集自动判断，国内直连、海外目标走代理，是日常最省流、访问国内服务最正常的模式。
- **全局模式（Global）**：所有流量（包括国内视频、网盘下载、系统更新、局域网以外的全部请求）强制经过代理节点。若在全局模式下触发了 Windows Update、Steam 游戏更新或 4K 视频播放，再叠加部分高倍率节点（如 2x、3x、5x），**几十分钟内就可能耗尽整月流量配额**。
- **直连模式（Direct）**：所有流量不经代理，直接由本地网络发出，常用于排查是否由代理节点引起的网页异常。

### 3. 常见安装冲突与安全卸载恢复流程

很多用户遇到过一种令人崩溃的现象：**卸载了代理软件之后，电脑浏览器彻底打不开任何网页（包括国内网站），但微信或游戏却还能联网**。

这并非软件“破坏了网卡”，而是因为卸载前未关闭**系统代理（System Proxy）**。代理客户端在运行时会将操作系统的 HTTP/HTTPS 代理指向 `127.0.0.1:7897`（或 `10808` 等本地端口）；如果直接强杀进程或直接卸载程序，软件没来得及把系统代理开关复原，浏览器就会继续傻等一个早已不存在的本地端口，从而报 `ERR_PROXY_CONNECTION_FAILED`。

**标准安全卸载与恢复步骤**：
1. **卸载前先关开关**：先在客户端内关闭 **“系统代理（System Proxy）”** 与 **“TUN 虚拟网卡模式”**（若安装了系统服务 / Service Mode，先在客户端设置中卸载服务）。
2. **退出主程序并执行卸载**：从系统托盘彻底退出客户端，再通过系统应用管理卸载。
3. **手动复核系统代理设置（若已断网）**：
   - **Windows**：打开“设置 → 网络和 Internet → 代理 → 手动设置代理”，确认“使用代理服务器”处于**关闭**状态；同时检查“自动检测设置”按需开启。
   - **macOS**：打开“系统设置 → 网络 → 当前连接的 Wi-Fi/以太网 → 详细信息 → 代理”，确认网页代理（HTTP）、安全网页代理（HTTPS）与 SOCKS 代理全部处于**关闭**状态。
4. **清理残留虚拟网卡与 DNS**：若此前开启过 TUN 模式异常退出，可在系统网络适配器中确认无残留异常路由，必要时在 Windows 执行 `ipconfig /flushdns` 或重启网络适配器恢复本地 DNS 解析。

---

## 八、常见技术问答（FAQ）

### Q1：同一台电脑上可以同时安装 Clash Verge Rev 和 v2rayN 吗？
可以同时安装，但**强烈建议不要同时开启运行**。两者默认都会尝试接管系统代理，且容易发生本地监听端口冲突（或同时创建 TUN 虚拟网卡导致路由回环与 DNS 劫持）。如需切换使用，务必先彻底关闭前一款软件的系统代理与 TUN 模式并退出进程，再启动另一款。

### Q2：为什么我的机场订阅在电脑端导入正常，手机端却提示格式错误？
常见原因有两个：一是电脑端与手机端使用的客户端内核不同（例如电脑用 Mihomo 认 Clash YAML，手机用 v2rayNG 认 Base64 URI），而你在复制订阅时手动指定了固定格式参数；二是手机端客户端版本过旧，无法解析订阅中新加入的 `hysteria2` 或 `vless` 字段。建议先在 [客户端平台与内核匹配检测器](/tools/client-check/) 核对两端内核与订阅格式匹配关系。

### Q3：免费开源客户端一定比付费商业客户端差吗？
完全不是。在 Windows、Android、Linux 和 OpenWrt 上，开源的 Clash Verge Rev、FlClash、v2rayN、v2rayNG、sing-box 与 OpenClash 本身就是事实上的行业标杆，功能完整且代码透明。商业付费客户端（Shadowrocket、Stash、Surge、Quantumult X）主要集中在 iOS 与 macOS 生态，其价值在于对苹果 `NetworkExtension` 底层内存限制的深度优化、精细化的抓包/重写调试功能以及官方商店的便捷分发体验。

### Q4：开启 TUN 模式后网速变慢或部分软件无法联网怎么办？
TUN 模式工作在网络层（L3），会接管所有不走系统代理的终端、游戏与桌面应用流量，对 DNS 配置与防回环要求极高。若同时开启了“系统代理”和“TUN 模式”，某些环境下可能造成重复代理或 DNS 冲突。建议优先仅开启“系统代理”满足浏览器日常使用；确需终端命令行或游戏代理时再启用 TUN 模式，并确保客户端已正确安装系统服务权限且未与其他 VPN/加速器软件同时运行。

### Q5：服务商只提供自研客户端，我还能在路由器上配置全家共享吗？
绝大多数仅提供自研专属客户端的服务商（即 R01 样本中 38.24% 不提供通用订阅链接的品牌）不支持直接提取配置部署到 OpenWrt 路由器。如果你有明确的全家透明代理、游戏主机加速或 Linux 服务器使用需求，建议在选购前先查阅 [机场品牌客户端交付方式查询](/tools/brand-client/)，优先选择明确提供标准 Clash / sing-box / V2Ray 订阅链接的服务商。

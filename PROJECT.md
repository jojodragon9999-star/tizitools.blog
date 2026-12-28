# PROJECT.md — 梯子工具 TiZi Tools (`tizitools.blog`)

## 1. 唯一正式项目身份
- **正式域名**：`https://tizitools.blog/`
- **中文品牌**：梯子工具
- **英文品牌**：TiZi Tools
- **品牌标语**：算清流量，选对工具。
- **主要语言**：简体中文 (`zh-CN`)
- **默认时区**：`Asia/Kuala_Lumpur` (UTC+8)
- **站长 Telegram**：`@yzq1529561465` ([https://t.me/yzq1529561465](https://t.me/yzq1529561465))（仅用于纠错与站点反馈，非任何机场官方客服）
- **部署目标**：Apache 静态站
- **工程状态**：全新旗舰建站（Phase 00 检查确认目标目录初始为空）

## 2. 商业展示策略与独立性边界
- **第一推荐品牌**：可信云（固定展示位，不代表客观性能或评分第一）
- **优先展示顺序**：1. 可信云 → 2. 暮光加速 → 3. 微风网络 → 4. 飞猫云 → 5. 大佬云
- **品牌库总量**：34 家（已恢复**光年梯**并纳入事实库与比较范围；所有推广入口默认 `enabled: false`，核验通过前保持停用）
- **商业隔离**：关闭商业链接后，全站工具计算、研究结论、客观比较与知识库输出必须完全一致。

## 3. 授权状态
- **当前已授权**：本地开发、数据处理、正文创作、构建、测试、修复、私有预览 (`127.0.0.1` + `noindex`) 及私有交付 ZIP。
- **未授权（显式阻塞）**：正式生产部署、公开搜索引擎索引、修改 DNS、Git 推送、付费 API、购买套餐。

## 4. 运行环境与构建记录
- **OS**：Windows (PowerShell 5.1)
- **Node.js**：`v22.14.0` (`C:\Users\USER\AppData\Local\Programs\nodejs`)
- **包管理器**：`npm 10.9.2`
- **主框架**：Astro 5 + TypeScript Strict + MDX + Zod + Native CSS Design Tokens + Pagefind
- **构建产物分离**：
  - 私有预览：`dist-preview/`（强制 `noindex, nofollow`）
  - 正式生产：`dist-production/`（仅在通过 `release:check` 且获得部署授权后生成）

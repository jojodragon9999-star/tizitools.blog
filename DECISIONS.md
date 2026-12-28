# DECISIONS.md — 工程架构与关键决策记录

| 日期 | 决策编号 | 决策内容 | 原因与约束 |
|---|---|---|---|
| 2026-12-28 | DEC-001 | 采用 Astro 5 + TypeScript Strict + MDX + Native CSS Tokens + Pagefind | 满足纯静态 HTML 输出、Apache 静态部署、零多余前端框架与全站静态 SEO/GEO/AEO 要求 |
| 2026-12-28 | DEC-002 | 通过 `TIZI_BUILD_MODE=preview\|production` 严格隔离 `dist-preview/` 与 `dist-production/` | 防止私有预览与正式发布目录混淆，预览产物强制注入 `noindex, nofollow` |
| 2026-12-28 | DEC-003 | 原始推广链接存放在 `private/commercial/affiliate-links.json`，默认全部 `enabled: false` | 严格遵守隐私与核验边界，未核验入口不暴露于公开静态产物 |
| 2026-12-28 | DEC-004 | 首页黄色实体模拟仪表主图采用原创高精度矢量工业渲染 + Sharp 输出 WebP/PNG 响应式资源 | 图像生成服务临时 503 不可用；依据总控第 05 节采用原创工业设计矢量渲染并输出多格式响应式资源，避免低质量通用图标 |
| 2026-12-28 | DEC-005 | 34 家品牌与 28 款客户端统一通过 `scripts/data/import.ts` 从原始授权资料清洗生成结构化 JSON，并单独记录 `data-conflicts.json` | 保证数据源头可追溯、冲突不覆盖、未知值为 `null`、统计可复算 |
| 2026-12-28 | DEC-006 | 有效汉字统计脚本直接解析 `dist-preview/` 最终静态 HTML 的 `<article data-content-body>` 区域并排除表格、代码、目录、导航与重复模块 | 严格满足总控第 19 节与 V3.0 有效汉字口径，杜绝虚高与作弊 |

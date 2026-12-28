# TASKS.md — 工程任务清单（可断点续建）

| taskId | goal | priority | status | deliverables | acceptanceCommand |
|---|---|---|---|---|---|
| T00-01 | 审计工作区、运行环境与 9 份授权资料哈希 | P0 | DONE | `PROJECT.md`, `DATA-AUDIT.md`, `private/sources/source-registry.json` | `npm run data:audit` |
| T01-01 | 建立独立 Site DNA、视觉变量、SVG Logo 与黄色实体仪表主图 | P0 | DONE | `SITE-DNA.md`, `src/styles/*`, `src/assets/brand/*`, `public/images/*` | `npm run build:preview` |
| T02-01 | 建立统一事实数据库（34品牌、套餐、优惠线索、28客户端、证据、冲突） | P0 | DONE | `src/data/*`, `private/commercial/affiliate-links.json`, `data-conflicts.json` | `npm run data:validate` |
| T03-01 | 实现 12 项独立可运行本地工具与商业隔离测试 | P0 | DONE | `src/lib/*`, `src/pages/tools/*`, `tests/*.test.ts` | `npm run test` |
| T04-01 | 编写首批 12 项旗舰正文（基线 52,843 有效汉字，待扩写达标） | P0 | NEEDS_EXPANSION | `src/content/pillars/*.md`, `PILLAR-MANIFEST.json`, `CONTENT-STATUS.csv` | `npm run content:count` |
| T05-01 | 实现 R01–R06 原创研究与复算脚本 | P0 | DONE | `research/results/*`, `RESEARCH-MANIFEST.json` | `npm run research:validate` |
| T06-01 | 实现关键词资产、页面矩阵、实体图谱、语义内链与每周增长引擎 | P1 | DONE | `KEYWORD-MASTER.csv`, `TOPIC-CLUSTERS.json`, `ENTITY-GRAPH.json`, `INTERNAL-LINK-GRAPH.json` | `npm run growth:weekly` |
| T07-01 | 私有预览构建、Pagefind 搜索、5 宽度 E2E、隐私/SEO 审计与私有 ZIP | P0 | DONE | `dist-preview/`, `ACCEPTANCE.md`, `HANDOFF.md`, `tizitools.blog-private-delivery.zip` | `npm run test:e2e && npm run privacy:audit` |

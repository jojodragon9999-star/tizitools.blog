# HANDOFF.md — 梯子工具工程交接与续建指南

## 1. 当前工程状态
- **私有预览已完整交付**：`dist-preview/`（110 个静态 HTML 页面，Pagefind 已索引 108 页 / 21,746 词）
- **自动化验证全绿（不含尚未扩写完万字承诺的内容深度项与未授权发布项）**：
  - `npm run data:validate` → PASS
  - `npm run test` → 3 文件 14 项测试全 PASS
  - `npm run research:validate` → PASS
  - `npm run keywords:audit` → 3,109 去重词 / 82 集群 / 0 重复
  - `npm run links:audit` → 110 页 / 12,626 有效内链 / 0 死链 / 0 孤立页
  - `npm run seo:audit` → PASS
  - `npm run privacy:audit` → 124 文件 0 泄露
  - `npm run accessibility:audit` → PASS
  - `npm run search:test` → PASS
  - `npm run test:e2e` → PASS（360/390/768/1280/1440px 零溢出、零正常页控制台错误、真实 404 状态码、Pagefind 搜索实测命中）

## 2. 下一轮优先级（详见 `PAGE-UPGRADE-QUEUE.csv`）
1. **P0 — 旗舰正文单页扩写**：12 篇旗舰正文目前共 **52,843 有效汉字**（2,806–7,018 字/篇），需按 `CONTENT-STATUS.csv` 逐篇继续深挖扩写至承诺的 10,000–18,000 有效汉字，并通过真人审核。
2. **P0 — 人工核验与授权**：核验 34 家推广链接归属与有效性、确认 `kexin888` 等优惠活动、完成真人审核签字后，方可申请正式生产部署与公开索引授权。
3. **P1 — R06 真实网络观测**：待获得自有或授权测试环境后启动 28 天基线观测。
4. **P1 — 搜索平台接入**：取得 GSC / Bing Webmaster 权限后导出数据填入 `private/keywords/search-console-template.csv` 并运行 `npm run growth:weekly`。
5. **P2 — 关键词库扩容**：基于真实搜索词从当前 3,109 词扩展至基础目标 5,000+ 词。

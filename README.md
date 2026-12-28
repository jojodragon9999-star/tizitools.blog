# 梯子工具 TiZi Tools (`tizitools.blog`)

> 算清流量，选对工具。面向中文用户的机场流量计算、套餐成本研究、客户端知识、网络故障诊断及消费决策门户。

## 快速启动
```powershell
$env:PATH = "C:\Users\USER\AppData\Local\Programs\nodejs;$env:PATH"
npm run dev              # 本地预览服务 (仅监听 127.0.0.1:4321)
npm run test             # 工具算法 / 客户端兼容 / 商业隔离单元测试
npm run data:validate    # 校验 34 品牌、263 套餐、22 优惠线索、28 客户端
npm run build:preview    # 构建私有预览产物 -> dist-preview/ (强制 noindex)
npm run search:index     # 构建 Pagefind 全文搜索索引
npm run search:test      # 校验搜索索引
npm run test:e2e         # Playwright 5 宽度响应式、交互、404 与搜索 E2E 测试
npm run seo:audit        # 技术 SEO 审计
npm run privacy:audit    # 隐私与未核验推广链接零泄露扫描
npm run links:audit      # 全站内链图谱与孤立页/死链审计
npm run growth:weekly    # 每周主动搜索增长维护闭环
```

## 重要目录说明
- `src/content/pillars/` — 12 篇核心 S++/S+ 旗舰正文 Markdown
- `src/data/` — 脱敏结构化事实数据库（品牌、套餐、优惠线索、客户端、证据）
- `src/pages/tools/` — 12 项浏览器本地交互工具
- `private/` — 私有商业配置（34 条未核验推广链接）、原始资料哈希清单、E2E 截图与 GSC/Bing 导入模板（禁止进入公开产物）
- `research/` — R01–R06 研究结果与复算输出
- `dist-preview/` — 私有预览静态构建输出（已配置 `noindex, nofollow`）
- `docs/apache.htaccess.example` — Apache 静态站部署配置模板

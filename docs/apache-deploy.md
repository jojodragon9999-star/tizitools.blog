# Apache 静态部署适配说明（本地准备，尚未执行线上部署）

- **目标服务器类型**：Apache 静态站点（`DirectoryIndex index.html`）
- **当前线上测试状态**：`NOT_RUN`（无目标 Apache 环境与部署授权）
- **配置模板**：见 [apache.htaccess.example](file:///c:/Users/USER/Desktop/tizitools.blog/docs/apache.htaccess.example)

## 关键检查项
1. 目录型 URL（如 `/traffic/`、`/tools/multiplier/`）直接返回对应目录下的 `index.html`。
2. 未知路径通过 `ErrorDocument 404 /404.html` 返回真实 HTTP `404`。
3. 为 Pagefind 的 `.wasm` 与静态 `.webp` 启用正确 MIME 类型。
4. 仅在取得明确部署授权、公开索引授权、隐私审核通过与真人审核签字后，才允许切换 `public/robots.txt` 与执行 `dist-production/` 发布。

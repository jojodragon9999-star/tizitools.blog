# DATA-AUDIT.md — 梯子工具授权资料与事实库审计报告

- **审计时间**：2026-12-28T08:13:03.571Z
- **原始资料目录**：`c:\Users\USER\Desktop\机场文件`
- **资料核验结果**：9 / 9 份授权原始文件全部读取并完成 SHA-256 哈希登记（详见 `private/sources/source-registry.json`）。

## 1. 核心实体统计口径
| 指标 | 数量 | 口径说明 |
|---|---:|---|
| 授权品牌总数（去重） | 34 | 含已恢复品牌 **光年梯** (`guangnianti`) |
| 明确含“不提供订阅链接”描述品牌 | 13 | 占 34 家样本的 **38.24%**（其余 21 家未直接推定为支持订阅） |
| 规范化套餐记录总数 | 263 | 个人套餐 249 条 + 定制方案 14 条（分离统计） |
| 已核验实时在售套餐数 | 0 | 全部标记为 `UNVERIFIED` 或 `CONFLICT`，未将静态资料冒充实时核验 |
| 优惠码线索总数 | 22 | 已核验有效活动 **0** 条；全部仅作线索披露 |
| 客户端实体数 | 28 | 覆盖 Windows / Android / iOS / macOS / Linux / OpenWrt 六大平台 |
| 已登记资料冲突项 | 7 | 全部保留在 `data-conflicts.json`，不静默覆盖 |

## 2. 重点治理说明
1. **可信云**：已登记协议（未明确 vs VLESS）、线路（全 IEPL vs 部分 IPLC）、节点数（60+ vs 地区相加 57 个）、客户端交付（自研 vs 第三方订阅提及）共 4 项内部冲突；优惠码 `kexin888` 缺折扣比例与有效期，轻量不限时包明确排除。
2. **大佬云**：资料仅含起步描述，`hasCompletePlanTable=false`、`eligibleForLowestPriceComparison=false`。
3. **无忧链接**：随心链接（疑似 ¥61）与忘忧链接（疑似 ¥77）精确价格置 `null`。
4. **边缘节点**：多档含“+”起步价，标记 `isStartingPrice=true`；`by668` 与 `xk808` 分别登记。
5. **神行 / 云界线**：共享线索码 `yjx888`，已登记 `CNF-006` 冲突。
6. **推广链接隔离**：34 条原始推广 URL 逐字保存于 `private/commercial/affiliate-links.json`，全部 `enabled: false`，不进入公开静态产物。

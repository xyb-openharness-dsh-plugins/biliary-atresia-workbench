# Schema 冻结契约（小胆宝 BaPal · 先天性胆道闭锁 · 罕见病 R3 #16）

- 冻结迁移文件：`schema/0001_initial.sql`
- 全量镜像文件：`schema/schema.sql`
- SHA-256：`5e9c70b54a3de8af7eefe73d50c42f5e36a8736e5888c3611cbb348801fa0a90`
- 冻结日期：`2026-11-28`

## 不可变契约

1. `0001_initial.sql` 冻结后禁止原地修改，后续变更只能新增 `0002_*.sql` 增量迁移。
2. `schema/schema.sql` 必须与 `schema/0001_initial.sql` 保持逐字节一致。
3. 全库 25 张表严禁出现任何主观判断类、综合评分推算类或入选资格类列名；婴儿大便比色卡 1–7 号与退黄生化（TBIL/DBIL/sBA/GGT）两列并置不写因果，PELD 分值与肝移植材料清单仅抄录/归集，不作指征判断。
4. 所有私密敏感表均带 `is_private` 字段（`feelings_logs` 缺省为 `1`），看板摘要 / 复诊导出 / AI 对话上下文三出口共享 `lib/privacy.mjs` 强制隔离。

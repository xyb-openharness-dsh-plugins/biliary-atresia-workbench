# DEV-PLAN · 小胆宝 BaPal（先天性胆道闭锁 R3 #16 家长代记工作台 · Issue #142 续建）

> **阶段定位**：M0–M2 已有孵化仓接管续建 → M3–M7 生产级工作台全量落地
> **上游继承**：保留既有 G1 草案（[BRIEF.md](./BRIEF.md)、[SPEC.md](./SPEC.md)、[SCHEMA.md](./SCHEMA.md)、[SCENARIOS.md](./SCENARIOS.md)）与 `prototypes/v0.1/` 原型精华（三层信息边界、大便颜色表达面与化验指标面两列并置不写因果、卧位身长与站位身高测量方式拆组、术后随访节点日历、移植评估材料清单只归集不判指征、疾病概要四段同源）。
> **生产基线**：对齐 `alagille-workbench` / `vte-workbench` 生产架构（25 张 SQLite 表 · 9 大指标分组 28 项指标 · 双患儿家长代记 Demo 画像 · `npm test` 16/16 + `npm run check` 25/25）。

---

## 1. 核心工程标识与边界约定

| 标识项 | 约定值 | 说明 |
|---|---|---|
| `API_PREFIX` | `'biliary-atresia'` | `/api/biliary-atresia/*` 全部后端路由前缀 |
| `PLUGIN_ID` | `'biliary-atresia-main'` | DSH 插件注册主 ID（`dsh/index.js`） |
| `DB_FILE` | `'biliary_atresia_workbench.sqlite'` | 本地 SQLite 数据库文件名 |
| `window.BILIARY_ATRESIA_APP` | 全局命名空间 | 前端单页应用挂载对象 |
| 品牌名称 | **小胆宝 BaPal** | 兼容既有 `prototypes/v0.1` 小黄宝 AtrePal 原型，统一面向 BA 患儿家长代记主体 |

### 家长代记视角与三层信息边界（继承 `docs/SPEC.md §4`）
1. **代记主体（Caregiver-Proxy）**：患儿（婴儿/学龄前儿童）不直接操作界面，由家长（如张妈妈、刘爸爸）代记每日大便比色卡色号、体温与喂养观察、处方药抄录与化验/超声/内镜报告原文。
2. **只做第 ① 层（记录）与第 ② 层（解释），零第 ③ 层（判断）**：
   - **婴儿大便比色卡 1–7 号首屏预警与退黄化验两列并置**：左列为家长对照 1–7 号婴儿大便比色卡记录的色号（1–3 号陶土白/灰白/浅米白无胆汁排泄便，4–7 号淡黄至金黄/黄绿胆汁排泄便）与照片本地归档状态，右列为生化化验数值（TBIL、DBIL、GGT、sBA），**严禁把颜色变化与单次化验自动合成因果结论**。
   - **葛西手术（Kasai HPE）日龄与术后退黄曲线**：以 Kasai 手术日为锚点派生「术后第 N 天」与「手术日龄（生后第 N 天）」，完整追踪术后 1/2/3/6 个月及长期随访的 TBIL / DBIL / GGT / sBA 退黄轨迹。
   - **术后胆管炎（发热 + 陶土便）急诊红旗记录**：记录体温（如 ≥38.0℃）、大便颜色突然变浅（跌回 1–3 号）、黄疸复现及既往胆管炎住院次数与出院小结原文，首屏醒目呈现家长已抄录的「主诊团队急诊就医红旗清单」，不在界面上替医生做排除诊断。
   - **术后激素、抗生素预防与利胆/维生素处方抄录**：原样抄录术后糖皮质激素阶梯医嘱、预防性抗生素（如口服头孢/磺胺交替医嘱）、熊去氧胆酸及脂溶性维生素 A/D/E/K 处方状态，**不做剂量换算或加减药/停药建议**。
   - **门脉高压、脾功能亢进与静脉曲张筛查独立轨道**：追踪腹部超声脾脏肋下距离/长径、门静脉流速、血小板计数（PLT）及胃镜食管胃底静脉曲张筛查报告原文，记录饮食防出血注意事项。
   - **PELD 评分客观要素与肝移植评估材料归集**：客观汇集 PELD 相关事实要素（总胆红素 TBIL、凝血 INR、白蛋白 ALB、年龄与生长状态）及病历上医生记录的 PELD 分值，并提供「肝移植评估准备材料清单」（手术记录、历次化验、超声/内镜、疫苗本、血型材料 `已有/待补`），**只归集材料，不评估移植指征或排序优先级**。
   - **MCT 强化营养与生长发育 Z-score 拆组**：按 2 岁前卧位身长与 2 岁后站位身高拆分可比组，同步记录高 MCT（中链甘油三酯）特殊配方奶/营养粉热卡强化及 HAZ / WAZ Z-score。

---

## 2. 9 大指标分组与 28 项指标规格（`METRIC_GROUPS` + `METRIC_DEFS`）

全站指标卡（固定高度 3D 翻面卡）与一图秀（多指标时间轴）共享同一份 `METRIC_GROUPS` 与 `METRIC_DEFS`，包含 3 项强制 `chartMode: 'dots'` 离散散点指标（`INFANT_STOOL_CARD_GRADE`、`CHOLANGITIS_FLARE_GRADE`、`PORTAL_VARICES_RISK_GRADE`）：

| 组别 Key | 组名 | 包含指标 Key（共 28 项，含 3 项 `chartMode: 'dots'`） | 临床与家长代记说明 |
|---|---|---|---|
| `1. stool_color_card` | 1. 婴儿大便比色卡与胆汁排泄观察 | `INFANT_STOOL_CARD_GRADE` (号 1–7, **`dots`**)、`DAILY_STOOL_COUNT` (次/天, curve)、`YELLOW_STOOL_RATIO` (%, curve) | 家长对照 1–7 号婴儿大便比色卡记录色号（1–3 号陶土灰白预警，4–7 号黄色胆汁便）及排便频次 |
| `2. kasai_jaundice_clearance` | 2. Kasai 术后退黄核心生化（TBIL/DBIL/sBA） | `TBIL` (μmol/L, curve)、`DBIL` (μmol/L, curve)、`SBA` (μmol/L, curve)、`GGT` (U/L, curve) | 葛西术后总胆红素、直接胆红素、血清总胆汁酸与 GGT 退黄动态曲线 |
| `3. cholangitis_redflag` | 3. 术后胆管炎红旗与发热炎症监测 | `CHOLANGITIS_FLARE_GRADE` (级 0–3, **`dots`**)、`BODY_TEMP_MAX` (℃, curve)、`CRP_LEVEL` (mg/L, curve) | 发热 + 大便颜色变浅/陶土便 + 黄疸波动的术后胆管炎急诊红旗观察分级与体温/CRP 记录 |
| `4. liver_enzymes_function` | 4. 肝细胞损伤与合成功能（ALT/AST/ALB） | `ALT` (U/L, curve)、`AST` (U/L, curve)、`ALBUMIN` (g/L, curve) | 转氨酶与血清白蛋白（肝脏合成功能及 PELD 评分核心要素） |
| `5. portal_htn_spleen` | 5. 门脉高压、脾亢与静脉曲张筛查 | `PORTAL_VARICES_RISK_GRADE` (级 0–3, **`dots`**)、`PLATELET_COUNT` (×10⁹/L, curve)、`SPLEEN_BELOW_RIB_CM` (cm, curve)、`PORTAL_VEIN_VEL` (cm/s, curve) | 超声脾脏肋下距离、门静脉流速、血小板计数（脾亢）与内镜食管胃底静脉曲张筛查分级 |
| `6. peld_coagulation` | 6. PELD 要素与凝血/维生素 K 监测 | `INR_COAG` (INR, curve)、`PELD_RAW_RECORD` (分, curve) | 国际标准化比值 INR 与门诊病历记录的 PELD 评分抄录值（仅抄录医生计算结果） |
| `7. fat_soluble_vitamins` | 7. 脂溶性维生素 A/D/E 营养水平 | `VITAMIN_25OHD` (ng/mL, curve)、`VITAMIN_A_LEVEL` (μmol/L, curve)、`VITAMIN_E_LEVEL` (mg/L, curve) | 胆汁排泄受阻相关的脂溶性维生素 A/D/E 血清水平监测 |
| `8. mct_growth_zscore` | 8. MCT 强化营养与生长发育 Z-score | `WEIGHT_KG` (kg, curve)、`HEIGHT_CM` (cm, curve)、`WAZ_ZSCORE` (SD, curve)、`HAZ_ZSCORE` (SD, curve) | 区分卧位身长与站位身高可比组，追踪年龄别体重（WAZ）与身长/身高（HAZ）Z-score |
| `9. post_kasai_med_adherence` | 9. 术后预防用药与高热卡喂养执行 | `DAILY_CALORIE_KCAL_KG` (kcal/kg/d, curve)、`MED_ADHERENCE_PCT` (%, curve) | 高 MCT 配方每日热卡摄入（kcal/kg/d）与术后处方药（激素/抗生素预防/熊去氧胆酸/维生素）执行率 |

> **3 项强制 `chartMode: 'dots'` 离散散点指标定义**：
> 1. `INFANT_STOOL_CARD_GRADE`（婴儿大便比色卡 1–7 号）：1=陶土白 · 2=灰白 · 3=浅米白/淡黄白（1–3 号为胆汁排泄受阻预警区） · 4=淡黄 · 5=亮黄 · 6=金黄 · 7=黄绿（4–7 号为有胆汁排泄区）。
> 2. `CHOLANGITIS_FLARE_GRADE`（术后胆管炎红旗观察 0–3 级）：0=体温正常且便色稳定4–7号 · 1=低热(<38.0℃)或便色较前变浅1档 · 2=发热(≥38.0℃)伴便色变浅或胆红素回升 · 3=高热寒战伴1–3号陶土便（急诊住院红旗）。
> 3. `PORTAL_VARICES_RISK_GRADE`（门脉高压与静脉曲张筛查 0–3 级）：0=脾脏不大且PLT正常 · 1=超声轻度脾大伴PLT轻度下降 · 2=中度脾亢(PLT<150)或胃镜见轻中度食管静脉曲张 · 3=重度食管胃底静脉曲张或既往曲张破裂出血史。

---

## 3. 25 张 SQLite 表结构规划（0 主观判断列）

严格遵循生产基线 25 表范式与 `docs/SCHEMA.md`、`scripts/check-wording.mjs` 规范，**绝不设立 `severity` / `riskLevel` / `risk_level` / `diagnosis` / `judgment` / `conclusion` / `verdict` 等第 ③ 层主观判断列**：

1. `subjects` — 患儿档案主表（化名、性别、出生日期、确诊日期、`kasai_date` 葛西手术日期、`kasai_age_days` 手术日龄、代记家长称谓、主诊医院）
2. `section_titles` — 看板/页签自定义标题配置表
3. `metric_defs` — 28 项指标目录定义表（与 `METRIC_DEFS` 同步，含 `chart_mode`）
4. `metric_group_titles` — 9 大指标分组目录表
5. `lab_results` — 退黄生化、肝功、凝血与脂溶性维生素化验结果表（TBIL、DBIL、sBA、GGT、ALT、AST、ALB、INR、PLT、CRP、Vit A/D/E、PELD 病历抄录值）
6. `stool_color_logs` — 婴儿大便比色卡（1–7 号）每日家长比对记录表（色号、排便次数、本机相册照片标记、记录人、原始备注）
7. `kasai_perioperative_records` — 葛西手术（Kasai HPE）围术期与出院小结原文摘录表（手术日龄、术中胆道造影原文摘录、术后退黄关键节点日期）
8. `cholangitis_episodes` — 术后胆管炎发作与急诊住院台账表（发热起止日期、最高体温、伴随大便色号、血培养/抗感染出院小结原文）
9. `post_kasai_prophylaxis_logs` — 术后激素阶梯与抗生素预防/熊去氧胆酸处方执行记录表（照处方抄录起始日、剂型、医嘱频次与完成状态）
10. `portal_hypertension_screens` — 门脉高压、脾亢与内镜静脉曲张筛查表（超声脾脏肋下 cm、门静脉内径与流速、胃镜静脉曲张描述原文）
11. `peld_transplant_checklists` — PELD 客观要素快照与肝移植评估准备材料归集清单表（材料名称、`已有/待补` 状态、存放位置、备注原文）
12. `growth_nutrition_logs` — 身长/身高（显式区分 `height_mode`：卧位身长 vs 站位身高）、体重、WAZ/HAZ Z-score 及高 MCT 强化喂养记录表
13. `feelings_logs` — 家长每日照护日志与夜间看护睡眠记录表
14. `visit_prep_items` — 复诊准备清单表（术后按月/半年随访节点、待带材料、待问医生问题、上次门诊原文摘录）
15. `trials_matches` — 胆道闭锁临床研究与登记项目字段符合度追踪表（仅展示登记字段符合项数 `n / m`，禁称匹配度/入选概率）
16. `viewpoints` — 临床指南与科普解释卡片表（卫健委 2025 版罕见病指南第 16 项、2018 版小儿外科指南、台湾大便比色卡筛查事实）
17. `reports` — 复诊前一页整理快照表
18. `hospitals` — 小儿外科/儿童肝病联合门诊/肝移植中心就诊台账表（含 POI 与联系方式）
19. `documents` — 本地化验单、出院小结、超声与胃镜报告文件索引表
20. `meds` — 照处方抄录的在用/既往药物台账表（熊去氧胆酸、预防抗生素、激素阶梯记录、脂溶性维生素 A/D/E/K）
21. `profile_facts` — 患儿结构化基线事实键值表
22. `import_batches` — 报告文档解析导入批次表
23. `import_candidates` — 解析候选事实表
24. `import_conflicts` — 导入冲突待家长核对表
25. `app_setting` — 应用设置表（主题、字号档位、减少动效、当前激活患儿 ID）

---

## 4. 双患儿家长代记 Demo 画像规格（张小宝、刘小玥）

| 维度 | 画像 A：**张小宝**（Kasai 术后早期退黄冲刺 · 大便比色卡与防胆管炎重点期） | 画像 B：**刘小玥**（Kasai 术后 5 年自体肝长期随访 · 门脉高压筛查与移植材料预备） |
|---|---|---|
| **患儿与代记者** | 男，4 个月 15 天（生后第 52 天行 Kasai 手术，术后第 83 天），代记者：张妈妈 | 女，5 岁 6 个月（生后第 68 天行 Kasai 手术，术后 5 年 4 个月），代记者：刘爸爸 |
| **大便比色卡（1–7 号）** | 术前 1–2 号（陶土白/灰白）→ 术后 2 周转 4 号（淡黄）→ 术后 5 周因胆管炎短暂跌回 3 号 → 近期稳定 5–6 号（亮黄/金黄） | 日常稳定 6–7 号（金黄/黄绿正常胆汁便），每周拍照留档，近 3 年无 1–3 号灰白便出现 |
| **退黄生化（TBIL/DBIL/GGT/sBA）** | TBIL 由术前 198.4 → 术后 1 月 108.6 → 术后 2 月 54.2 → 近期 28.5 μmol/L；DBIL 16.2 μmol/L；GGT 312 U/L；sBA 38.4 μmol/L | TBIL 36.8 μmol/L，DBIL 21.4 μmol/L，GGT 168 U/L，sBA 46.5 μmol/L，ALT 46 U/L，AST 58 U/L |
| **术后胆管炎红旗与预防用药** | 术后第 36 天曾出现发热 38.4℃ 伴便色变浅（`CHOLANGITIS_FLARE_GRADE = 2`），住院抗感染 10 天后缓解；已完成术后激素阶梯减量，现按处方服熊去氧胆酸 + 口服抗生素预防 + Vit A/D/E/K | 术后前 2 年共发生 2 次胆管炎住院（均已归档出院小结），近 3 年 `CHOLANGITIS_FLARE_GRADE = 0`；长期按处方服熊去氧胆酸 + 脂溶性维生素 D/E/K |
| **门脉高压与脾亢/静脉曲张** | 腹部超声脾脏肋下 0 cm，门静脉流速 22.4 cm/s，血小板 PLT 295×10⁹/L（`PORTAL_VARICES_RISK_GRADE = 0`） | 超声脾脏肋下 3.2 cm，门静脉流速 16.5 cm/s，PLT 112×10⁹/L（脾亢）；胃镜示食管下段轻度静脉曲张无红色征（`PORTAL_VARICES_RISK_GRADE = 2`），日常软食避硬刺 |
| **PELD 要素与移植材料清单** | ALB 40.2 g/L，INR 1.02，病历抄录 PELD -2 分；移植材料清单已归集出院小结与历次化验（3 项已有 / 2 项待补） | ALB 36.5 g/L，INR 1.18，病历抄录 PELD 4 分；移植评估准备材料清单已归集手术记录、6 次生化、超声/胃镜报告、血型与疫苗记录（5 项已有 / 1 项待补） |
| **MCT 强化营养与生长 Z-score** | 高 MCT 特殊配方奶强化喂养（125 kcal/kg/d）；**卧位身长** 63.2 cm（`HAZ_ZSCORE` -0.9 SD），体重 6.45 kg（`WAZ_ZSCORE` -0.8 SD） | 普通软食三餐 + MCT 营养粉加餐（95 kcal/kg/d）；已切换**站位身高** 109.8 cm（`HAZ_ZSCORE` -1.2 SD，同时保留 1 条床旁卧位身长记录验证拆组不连线），体重 18.2 kg（`WAZ_ZSCORE` -1.0 SD） |

---

## 5. M3–M7 实施与验收里程碑

1. **M3（Schema & Seed）**：落地 `schema/0001_initial.sql` 与 `schema/schema.sql`（25 张 SQLite 表，0 主观判断列），`lib/db.mjs` 自动建库并注入双患儿家长代记画像（**张小宝**、**刘小玥**）全套 9 组 28 项指标时间序列数据。
2. **M4（后端与插件契约）**：完成 `dsh/index.js`（`PLUGIN_ID = 'biliary-atresia-main'`、`API_PREFIX = 'biliary-atresia'`、`DB_FILE = 'biliary_atresia_workbench.sqlite'`）、`lib/client.js`、`lib/layout.js`、`lib/privacy.mjs`。
3. **M5（前端单页工作台）**：完整迁移并构建 `public/`（挂载 `window.BILIARY_ATRESIA_APP`），覆盖婴儿大便比色卡 1–7 号首屏预警、Kasai 退黄曲线、胆管炎红旗、激素与抗生素预防台账、门脉高压/脾亢/静脉曲张筛查、PELD 客观要素与移植材料归集、MCT 营养生长 Z-score、9 组 3D 翻面指标卡与一图秀（含 3 项 `dots` 散点）。
4. **M6（测试与门禁）**：迁移 `test/*.test.mjs`（16/16 PASS）与 `npm run check`（25/25 PASS，且 `package.json` `check` 首两项必为 `node scripts/check-frontend-syntax.mjs . && node scripts/check-css-classes.mjs .`）。
5. **M7（视觉实渲验收）**：运行 `scripts/capture-shots.mjs` 生成 `docs/shots/01-dashboard-overview.png`、`02-metrics-cards-flip.png`、`03-timeline-chart.png` 并用 `read_file` 肉眼审阅。

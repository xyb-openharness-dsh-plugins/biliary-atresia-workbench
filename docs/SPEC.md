# SPEC · 小黄宝 AtrePal（先天性胆道闭锁患儿家长工作台）

> 状态：**G1 草案（未签认）** ｜ 版本 v0.1.0 ｜ 2026-11-25
> 上游：`docs/BRIEF.md`、`docs/USER-RESEARCH.md`、`docs/SCENARIOS.md`、`docs/DIFF-MATRIX.md`
> 下游：`prototypes/v0.1/`（已交付）、`docs/PROTOTYPE-REVIEW.md`（G2 待签）
> 本 SPEC 不替代用户确认；原型与本文冲突时以原型为准，并回改本文。

## 1. 目标与非目标

**目标（一期）**：让 BA 患儿家长能在同一处完成五件事——
① 记录**颜色**（对着卡片选档）与**化验数值**（并置，不合并、不写因果）；
② 记录生长测量与喂养营养（**双轨，测量方式拆可比组**）；
③ 查看术后随访节点各自的日期与状态（**只提醒该去查了，无恢复好坏判读**）；
④ 维护"照处方抄录"的用药台账、复诊准备清单与**移植评估材料清单（只归集）**；
⑤ 打开一份**只做解释**的疾病概要（四段 + 固定出口）。

**非目标（一期不做，且界面不占位）**：诊断/分型/预后、病情分级与任何合成分、用药建议与剂量换算、治疗选择、
移植指征判断、云端同步与账号、导出分享、学校说明材料生成、真实病历数据。

## 2. 用户与主体模型

| 概念 | 定义 | 一期实现 |
|---|---|---|
| 主体 `subject` | 患儿（本台由家长代记） | 两套合成档案 A / B，`demo-data.js` → `profiles[]` |
| 代记者 `recorder` | 家长本人 | 一期只有单一代记者（`stool[].by` 只记"妈妈/爸爸/奶奶"这类观察记录人，不做账号） |
| 转发/告知对象 | 医生（只读屏幕/纸质） | 一期只做"复诊准备清单"这种可照着念的产物 |
| 锚点日 `anchorDate` | Kasai 手术日 | `profiles[].kasaiDate`；状态卡"D+N 天"由它派生，不手填 |

## 3. 信息架构

```
看板（home）
├── 状态卡（36 号 §2.6 四件：eyebrow / 第 N 天 / 现状行 / 出口按钮排）
│   ├── 出口①「看随访节点 →」
│   └── 出口②「疾病概要：先天性胆道闭锁是什么？」（primer 的第二入口）
├── 看板提醒（表达面 / 指标面 两列并置，不写因果）
├── 常用入口（6 个：三个页签 + 复诊准备整页 + 移植材料整页 + 一图秀整页）
├── 一图秀（多指标时间轴，同屏 ≤4 条线）
└── 指标卡（按 3 个类别分组，与一图秀同一目录）
页签
├── ① 大便颜色与黄疸：两列并置（表达面 / 指标面）
├── ② 生长与喂养：双轨（测量面 / 喂养面）
├── ③ 随访节点：待去 / 已去两段 → 节点整页
├── ④ 就诊与移植评估准备：用药台账 + 复诊清单（整页）+ 移植材料（整页）
└── ⑤ 疾病概要：四段摘要 + 整页（primer 模块，第三个入口）
整页视图路由（history 双入口：返回 / ✕）
├── stool-detail（含 5 档色卡对照）
├── lab-detail（原报告单位/方法/来源）
├── followup-detail
├── transplant-list
├── visit-prep
└── chart-full（一图秀放大）
```

## 4. 边界清单（信息三层，逐条可测）

本台整体只做**第 ① 层（记录）与第 ② 层（解释）**，**第 ③ 层（判断）一句都不生成**。

| # | 不做 | 具体到界面 |
|---|---|---|
| B1 | 不诊断、不分型 | 无 `diagnosis` 字段；色阶不叫"异常/正常"；不列各型定义 |
| B2 | 不做病情分级 / 活动度 / 合成分 | 无 `severity` / `score` / `overall` / `grade` 字段；随访页明写只提醒日期 |
| B3 | 不做预后、生存期、"会不会好" | 全站无此类文案（禁词闸门扫 4 个患者可见面文件 0 命中） |
| B4 | 不做因果推断 | 颜色列与化验列并置，中间无"因为/由于/导致"；一图秀只写"同时发生了什么" |
| B5 | 不做用药建议、剂量换算、加减量 | `meds[].recordedAs` 固定写"以处方为准"；页面写"不计算、不换算、不提示加量或减量" |
| B6 | 不做治疗选择 | 疾病概要治疗全景段末尾固定出口（见 §4.1） |
| B7 | 不做大便颜色卡判读 | 只记色阶档位与照片有无；不写"这档算不算异常""要不要就医" |
| B8 | 不做单位换算、不做"正常/异常"判定 | 化验只存数值 + `unitNote` + `method`；参考区间不落库 |
| B9 | 不做移植指征判断 | 材料清单只有 `已有/待补`；不算时机、不排序优先级 |

### 4.1 疾病概要的固定出口（36 号 §2.2 登记口径，**本项目取第二句**）

BA 是**非肿瘤慢性病/先天性疾病**：它有"术前 → Kasai 术后 → 移植评估"的诊疗阶段，但**没有肿瘤那种病期与治疗线序**，
因此照抄肿瘤那句（"按病期与线序排列"）属失真。治疗全景段末尾原话照抄：

> 以上是文献与指南里列出的手段类别，按受累器官与病情轻重排列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。

- 写入位置：`primer-data.js` → `sections[landscape].exit` **与** `sections[landscape].points` 末条（双写，因为闸门 L13 只扫 `intro / points / groups`）；
- 闸门：`node scripts/check-primer-links.mjs` 的 **L13** 同时断言"原话关键词齐"与"排列口径在登记表内"——本轮实测 **23 通过 / 0 失败**；
- 配套约束（36 号 §2.2 对非肿瘤病种）：治疗全景只写**手段类别**，不写具体药名、剂量、疗程、疗效排序、手术指征。

## 5. 数据模型（候选，G2 后细化）

**分层原则**：事实层不跟页签走；页面只读"读模型"；派生的展示值（差值、归一化坐标）只算不存。

### 5.1 事实层（entities）

| 实体 | 关键字段 | 一期载体 |
|---|---|---|
| `subject` | `id`, `name`(化名), `bornDate`, `dxDate`, `kasaiDate`(锚点), `ageLabel`, `hospital` | `profiles[]` |
| `stoolObservation` | `id`, `date`, `level`(1–5), `photo`, `noteRaw`, `by` | `profiles[].stool[]` |
| `labReport` | `id`, `date`, `tbil`, `dbil`, `tba`, `ggt`, `alt`, `ast`, `lab`, `unitNote`, `method` | `profiles[].labs[]` |
| `growthMeasure` | `id`, `date`, `weight`, `height`, `heightMode`, `scale` | `profiles[].growth.measures[]` |
| `nutritionRecord` | `id`, `date`, `feeding`, `fortify`, `mct`, `vitamins`, `mealMinutes`, `vomit` | `profiles[].growth.nutrition[]` |
| `followupNode` | `id`, `dueDate`, `label`, `kind`, `place`, `status`, `doneDate`, `noteRaw` | `profiles[].followups[]` |
| `transplantItem` | `id`, `item`, `status`(`已有`/`待补`), `where`, `noteRaw` | `profiles[].transplant.items[]` |
| `medicationRecord` | `id`, `nameRaw`, `since`, `form`, `recordedAs`, `purposeRaw`, `prescriber`, `status` | `profiles[].meds[]` |
| `visitPrep` | `nextDate`, `dept`, `bring[]`, `questions[]`, `lastVisit{date, summaryRaw}` | `profiles[].visitPrep` |
| `careEvent` | `id`, `date`, `lane`(surgery/visit/exam), `label`, `kind` | `events[profileId][]` |

**刻意缺失的字段**（有意的，不是漏）：`severity` / `score` / `overall` / `grade` / `diagnosis` / `risk` / `dose` / `recommendation` / `indication` / `priority`。
这十类一旦出现在数据结构里，等于把第 ③ 层判断偷偷存进事实层；`check-wording.mjs` 的「判定列」规则会拦其中的键名写法。

### 5.2 读模型（派生，不落库）

| 读模型 | 从哪来 | 给谁用 |
|---|---|---|
| `seriesFor(code)` | 事实层按指标代码取数；`height` 按 `heightMode` 再分组 | 指标卡、一图秀 |
| `metricGroups[]` / `metrics[]` | 静态目录（`demo-data.js`） | 指标卡与一图秀**共用**，保证组名/顺序/项数一致 |
| `latest(code)` / `deltaText(series)` | 最新一条 + 同组前一次 | 指标卡正面（`changeMode` 决定绝对量或百分比） |
| `chartSvg()` | 序列 + 时间窗 + 事件泳道 | 一图秀（时间域**只由数据点决定**，事件开关不改坐标） |
| `statusCard()` | `kasaiDate` 与 `today` 派生天数 | 看板状态卡（天数不手填） |
| `dashboardAlerts` | 表达面与指标面各自最新一条 | 看板两列并置（只有一侧时也给空态） |

### 5.3 演进走查（`docs/14-HTML-AND-DATA-CONTRACT.md` 要求）

| 变化 | 结果 |
|---|---|
| 把"大便颜色与黄疸"拆成两个页签 | 事实不变，只是读模型换呈现 → 不需要迁移 |
| 新增一个普通化验指标（如 ALP） | 只加 `metrics[]` 一条 + 事实字段 → 不建新表 |
| 单位从 μmol/L 换 mg/dL | 新起一条可比组（`unitNote` 变），旧点不重算 |
| 同一天两种测量方式 | 已按 `heightMode` 分组；不连线 |
| 色卡从 5 档换成官方 9 档 | 只改 `stoolPalette` 与 `level` 取值域，事实字段不变 |
| 两套档案切换 | 清空 UI 状态（翻面/选中/时间窗），事实各自独立 |
| 二期接多端同步 | 事实层已带 `id`/`date`/来源，加 `revision` 不改结构 |

## 6. 验收（G1 层，逐条可执行）

| ID | 判据 | 手段 | 现状 |
|---|---|---|---|
| AC1–AC12 | 见 `docs/BRIEF.md` §6 | `node scripts/probe-ba-cdp.mjs` | **61/61 通过**（见 `MILESTONE-EVIDENCE.md` §4） |
| AC8 | 疾病概要四段 + L1–L13 链接语义 | `node scripts/check-primer-links.mjs` | 26 项结构 / 23 通过 / 0 失败 |
| AC12 | 患者可见文案红线（8 条禁词） | `node scripts/check-wording.mjs .` | 扫 4 文件 0 命中 |
| AC13 | 家族合同与审计三态 | `npm run check`、`npm run audit:loop` | EXIT=0；audit 15 pass / 6 skip / 0 fail |
| AC14 | README `## 疾病概要` 四段与数据同源 | 人工比对 + `check-conformance.mjs`（`primer/*`） | 见 §7 |
| AC15 | 主题 ≥2 套 + 大字 + 减少动效（本批硬要求） | CDP `T1–T3` | 通过（3 套 / 3 档 / 有效） |

## 7. 文档与唯一源约定

- **疾病概要唯一源** = `prototypes/v0.1/primer-data.js`（`window.DISEASE_PRIMER`，四段 id 固定 `definition/evidence/landscape/trend`）。
  README 的 `## 疾病概要` 是同一份内容的正文版，人工同步；小标题必须与数据一致（`### 定义` / `### 医学资料规范和指南情况` / `### 目前治疗全景概要` / `### 发展趋势`）。
- 疾病概要**不**从 `demo-data.js` 复制内容（避免两份真相）。
- 指标目录唯一源 = `demo-data.js` → `metricGroups` + `metrics`；指标卡与一图秀都从这里读。
- 版本唯一源 = `VERSION`（`0.1.0`）；页面 chip 与页脚由 `demo-data.js` 的 `meta.version` 渲染，`package.json` 同值。

## 8. 风险与未决（G2 需拍板）

| # | 风险/未决 | 需要谁拍板 |
|---|---|---|
| R1 | 零访谈，模块优先级可能整体错位 | 开发者 + 家长代表 |
| R2 | 随访节点间隔：现在按"你孩子的手术日与门诊安排"填，**不写死月数**。是否要提供一套"常见节点模板"？ | 开发者（要给模板就必须写明来源与地方差异，不能当全国统一标准） |
| R3 | 大便颜色卡档位：现在自建 5 档。是否要改用官方 9 色卡（需先取得卡片原件，本轮未取得） | 产品 + 医学审校 |
| R4 | 「③ 随访节点」是否允许家长自定义新增节点（现在只有档案内既有节点） | 产品 |
| R5 | 二期同步形态（导出文件 / 局域网 / 云端） | 产品 + 家长 |
| R6 | README 四段是否需要脚本从 `primer-data.js` 生成（现在人工同步） | 维护者 |
| R7 | 指标卡背面是否加"来源编号"（现在只有来源名称） | 产品 |

## 9. 二期候选（不排期）

多端同步与导出、跨年关键字检索、学校说明材料（需重新调研）、官方色卡接入（需先取得原件）、随访间隔本地化（需地方指南证据）。

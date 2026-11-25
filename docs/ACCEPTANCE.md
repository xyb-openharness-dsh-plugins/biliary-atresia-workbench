# 验收记录 · 小黄宝 AtrePal（先天性胆道闭锁患儿家长工作台）

> 版本 **0.1.0**（`VERSION` / `package.json` / `demo-data.js` 的 `meta.version` 三处一致）
> 验收日期：2026-11-25 ｜ 验收环境：Windows 10（i5-10200H / 64 GB）/ Node **v24.22.1** / Chrome 本机安装版（headless=new）
> **本文件只记录我实际跑过的**。没跑的写"未验证"并给原因，不用"应当可用"顶替。

## 0. 环境与版本

| 项 | 值 |
|---|---|
| 代码版本 | **本目录不是 git 仓库**（未 `git init`），因此没有 commit/hash；本轮也**未获授权**做 commit / push |
| 包名称 / 版本 | `@xyb-community/biliary-atresia-workbench` / `0.1.0` |
| tgz / SHA-256 | **未打包、未安装**（本轮只做原型，不走装机） |
| Desktop 版本 / OS / 架构 | **未接入**：未在 DSH Desktop 里加载过 |
| 安装入口 / 实际 profile | 不适用（未安装） |
| Agent 是否运行在目标 Desktop 内 | 否（本会话跑在 DSH 子代理侧） |
| 原型指纹 | `index.html` sha256 前 24 位 `f11f82d6625bf3c48529bd95`（96,260 B / 1,708 行） |
| 断言脚本 | `scripts/probe-ba-cdp.mjs` sha256 `7b6a2c0ee6e6d85672d15773`（45,244 B / 711 行）**未接入 `npm run check` 链** |

## 1. 分层验收（L1–L8：一层绿不等于下一层绿）

| 层 | 名字 | 结论 | 证据 |
|---|---|---|---|
| **L1** | 静态 / 语法 / 包合同 | **通过** | `npm run check` → **EXIT=0**（底本残留 42 文件 0 命中；文案红线 4 文件 8 规则 0 命中；随包占位符 0；试验匹配契约 ✓；`node --check` 两个入口脚本通过） |
| **L2** | 家族审计三态 | **通过（含 6 项 skip）** | `npm run audit:loop` → **EXIT=0**，**15 pass / 6 skip / 0 fail**；skip 逐条写原因（见 §3） |
| **L3** | 原型浏览器行为 | **通过** | `node scripts/probe-ba-cdp.mjs` → **EXIT=0**，**61/61**；`--self-test` → EXIT=0（3 条反向对照报红）；`chrome --headless=new --dump-dom` → EXIT=0，DOM 108,038 字符 |
| **L4** | 数据边界（禁词 / 判定字段 / 口径） | **通过** | 文案红线 0 命中；`demo-data.js` 无 `severity/score/overall/grade/diagnosis/indication` 字段；`primer-data.js` 的 `landscape` 双写出口句且 L13 绿 |
| **L5** | 疾病概要链接语义（L1–L13） | **通过（静态）**；`--http` **未执行** | `node scripts/check-primer-links.mjs` → **EXIT=0**，26 项结构 / 23 通过 / **0 失败**；`--http` 未跑（原因见 §5 第 3 条） |
| **L6** | 打包 / 装机 | **未验证** | 未 `npm pack`、未安装 |
| **L7** | Desktop 真加载（列表→入口→业务页） | **未验证** | 未接入 Desktop |
| **L8** | 业务闭环（真实数据 / 真实用户） | **未验证** | 零访谈（`USER-RESEARCH.md` §0）；无真实病历数据（且不该有） |

> 一句话：**L1–L5 绿，L6–L8 未验证**。L3 绿不能推断 L6/L7 绿——原型是 `file://` 双击打开的，装进 Desktop 是另一条链。

## 2. 交付物验收（本轮 13 件）

| # | 交付物 | 状态 | 证据 |
|---|---|---|---|
| 1 | `docs/USER-RESEARCH.md` | 完成 | 含 **§0 零访谈声明**（访谈/问卷/社群语料/医生/现场 逐项写 0）、三层证据分级、8 条缺口 |
| 2 | `docs/BRIEF.md` | 完成 | 代表谁（§2）、核心场景（§3）、三条差异摘要（§4）、什么算成功 AC1–AC12（§6）、三层信息边界（§7）、硬约束 H1–H7（§8） |
| 3 | `docs/SCENARIOS.md` | 完成 | **10 条**（一期 8 + 二期 2），逐条五层落地表；角色在 BRIEF §2 |
| 4 | `docs/DIFF-MATRIX.md` | 完成 | **4 条差异**（D1 颜色/数值分轨、D2 随访节点日历、D3 生长喂养双轨、D4 移植材料只归集），每条六项 |
| 5 | `docs/SPEC.md` | 完成（G1 草案，未签） | 边界清单 B1–B9；**§4.1 登记出口句取"非肿瘤第二句"**并写明理由 |
| 6 | `research/PRIMER-DRAFT.md` | 完成 | 36 号四段草稿 + **改稿留痕 6 条**（含"82 条≠82 项在研"的口径修正） |
| 7 | `research/SOURCES-LEDGER.md` | 完成 | **8 条入库**（S01–S08）逐条实测状态码；**5 条弃用**（Orphanet JS 挑战页 / NCBI reCAPTCHA / BC 色卡 PDF 超时 / medlive 栏目页 / 转载媒体） |
| 8 | `prototypes/v0.1/index.html` | 完成 | 单文件 96,260 B / 1,708 行；`file://` 直开；import=0 / fetch=0 / 外链资源=0（CDP `B4`：请求 3 条全 file://） |
| 9 | `prototypes/v0.1/demo-data.js` | 完成 | 两套合成档案 A/B；**7 个指标**；**3 组目录**；色阶 5 档；刻意无判定字段 |
| 10 | `prototypes/v0.1/primer-data.js` | 完成 | 四段 id 齐全；`landscape` 有 `points` + `exit` 双写（L13 绿） |
| 11 | `docs/PROTOTYPE-REVIEW.md` | 完成（**G2 未签**） | 摘要哈希；§2 确认矩阵全为"待确认"；§3.1 逐条怎么验的；§3.2 三个真缺陷；§5 偏差 D1–D8；§6 签认栏空着 |
| 12 | `docs/MILESTONE-EVIDENCE.md` | 完成 | M1–M6：命令原文 + 61 条断言输出摘录 + 修正记录 + 9 条未验证清单 |
| 13 | `docs/ACCEPTANCE.md`（本文件）+ `README.md` 的 `## 疾病概要` | 完成 | README 四段小标题与 `primer-data.js` 同源（`### 定义` / `### 医学资料规范和指南情况` / `### 目前治疗全景概要` / `### 发展趋势`） |

## 3. 家族一致性明细（`npm run audit:loop`）

**EXIT=0，15 pass / 6 skip / 0 fail**，skip 逐条原因：

| skip 项 | 原因（脚本原文摘要） | 是否需要本轮处理 |
|---|---|---|
| `data-dir` | 尚无「资料目录」能力（pickDirectory / showDirectoryPicker / setDataRoot / `/root` 写入端点皆无） | 否，M0 骨架阶段 |
| `patient-create` | 尚无患者/档案功能面（无创建入口、无 `/profiles` 路由、无建表） | 否，M3 |
| `schema-words` | 无 `schema/` 目录（M3 未开始） | 否，M3 |
| `trial-chain` | 本仓无临床试验后端且 `research/` 无试验快照 | 否，本项目不做试验匹配 |
| `trial-snapshot` | `no clinical snapshot found` | 否，同上 |
| `ui-parity` | 还没有 `prototypes/v0.2` 或 `public/` | 否，M5 |

**与开工基线对比**：基线 14 pass / 7 skip / 0 fail → 本轮 **15 pass / 6 skip**，变化项是 `primer-links`（skip → pass），因为本轮真的写出了 `primer-data.js` 并过了 26 项链接断言。

**`npm run audit`（conformance）本轮未执行**：任务给的三条命令不含它，且它判定的多是 M2–M5 里程碑项（`lib/layout.js`、`public/`、`DEV-REQUIREMENTS`）。
我没有为了让任何一条变绿去改 `scripts/`、`lib/`、`package.json` 检查链——任务明确禁止改门禁。**状态如实记为"未执行"**。

## 4. 通用验收矩阵（模板 ID 逐条结论）

| ID | 层级 | 操作和预期 | 真实结果 | 证据 | 结论 |
|---|---|---|---|---|---|
| ACC-00 | 静态 | 家族一致性无 fail | `dsh-wb-cli audit` 未跑（本机未装该 CLI）；等价物 `check-conformance.mjs` 本轮未执行 | — | **未验证** |
| ACC-01 | 静态 | 语法/包合同/清单 | `node --check` 两入口 + `check-workbench-package` + `check-host-contract` + `smoke-activate` 全过 | `npm run check` EXIT=0 | **通过** |
| ACC-02 | 集成 | 代表业务链与主体隔离 | 原型层：两套档案切换整页联动不串档（CDP `S1/S2`）；**无业务后端** | CDP S1/S2 | **部分（仅原型层）** |
| ACC-03 | 包 | 从 tgz 安装，版本/hash 一致 | 未打包未安装 | — | **未验证** |
| ACC-04 | UI | 已安装列表→左侧入口→业务页 | 未接入 Desktop | — | **未验证** |
| ACC-05 | UI | 无会话可用、所选布局、原生会话 | 未接入 | — | **未验证** |
| ACC-06 | UI | 一级/二级页与配置弹窗逐项对照 | 原型层：6 页签 + 6 个整页路由 + 设置抽屉全部可开（CDP `N1` / `A1–A10` / `T1–T3`） | CDP | **部分（原型层通过）** |
| ACC-07 | UI | 窄容器/大字/翻面/趋势/键盘 | 390 与 1440 零横向溢出；3 档字号；翻面 rect 不变（276px）；趋势单点不连线；Tab 可达（原生 button） | CDP `W1/W2`、`T2`、`M1–M10`、`R1–R3` | **通过（Chromium 下）** |
| ACC-08 | 跨页 | 单一事实新增后各页一致 | 原型层：指标目录单一源（`metricGroups`+`metrics`），指标卡与一图秀同源；切档案后各页同步 | CDP `S1`、`M1` | **通过（原型层）** |
| ACC-09 | 文件 | 预览/解析/确认/导出真实格式 | **一期不做导入导出** | — | **不适用** |
| ACC-10 | 外部 | API/MCP/cron 链路 | **零外部请求**（CDP `B4`：3 条请求全部 `file://`） | CDP B4 | **不适用（有意零外链）** |
| ACC-11 | UI | UI 确认版本与实际实现对应 | 版本 chip = `v0.1.0`，三处版本一致；指纹见 §0 | CDP `V1/V2`、`dump-dom` | **通过** |
| ACC-12 | — | 重启恢复记录 | 原型无持久化（设置只在内存） | — | **未验证** |
| ACC-13 | — | 纠正/删除后缓存失效、主体隔离 | 原型无缓存层；档案切换隔离已验证 | CDP `S1/S2` | **部分** |
| ACC-14 | — | 可选记忆服务离线 | 未接记忆服务 | — | **不适用** |
| ACC-15 | — | 资料目录/会话双状态 | 未实现 | — | **未验证** |
| ACC-16 | — | 快速切换丢弃旧状态 | 切档案清空翻面/选中/时间窗（CDP `S2`） | CDP S2 | **通过（原型层）** |
| ACC-17 | — | 渐进披露、错误不隐藏 | 设置抽屉可展开收起；空态文案区分"还没有记录"；整页"本台不做什么"段落可找到 | 原型人工查看 | **部分（未做用户测试）** |
| ACC-18 | — | 外部字段来源/时效可追溯 | 每条化验带来源/单位/方法；每条筛查节点带原文摘录；疾病概要每条来源带 `kind` 与页码状态 | `SOURCES-LEDGER.md`、CDP `P7` | **通过（原型层）** |
| ACC-19 | — | 长列表滚到中段标题仍可见 | 整页视图顶栏 + 表格 `th` 均 `sticky` | 原型人工查看 | **通过（原型层）** |
| ACC-20–ACC-31 | — | 设置/凭据/发布/原生 Agent 面板 | 未接入 Desktop；无凭据；未发布；未接原生面板 | — | **未验证 / 不适用** |

## 5. 限制与需要用户完成的事

1. **G2 签认**：`docs/PROTOTYPE-REVIEW.md` §6 空着，需要开发者（或家长代表）当场点一遍再签。
2. **医学措辞审校**：疾病概要四段的事实性表述由我负责，**没有医生过目**。
3. **装机验收**（ACC-03–ACC-05）：需要 DSH Desktop 环境，且要到 M5 把界面提升到 `public/` 之后才有意义。
4. **空时间窗空态未实测**：两套档案在每个选项卡窗内、每个指标都至少 1 条记录，造不出自然空窗口（`PROTOTYPE-REVIEW.md` D1）。
5. **`--http` 链接实测未跑**：三条来源站对脚本 403/412，跑了只会得到 WARN；可达性已在 `SOURCES-LEDGER.md` 用 HEAD/GET 单独记录。
6. **真实设备未测**：只测 Chromium 桌面 + CDP 模拟 390/1440；Safari / iOS / 安卓 / 读屏软件未测。
7. **指南正文未读**：2025 与 2018 两份指南原件均未取得（412/403），本台刻意不引正文——所以 L5 验的是"链接语义"，不是"条款正确"。

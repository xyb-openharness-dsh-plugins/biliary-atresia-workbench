# MILESTONE-EVIDENCE · 小黄宝 AtrePal v0.1.0

> 规则：**没有证据不算完成**。本文件逐里程碑登记 ①交付物 ②验证命令与关键输出原文 ③未验证项及原因。
> 所有输出均为 **2026-11-25** 在本机真实执行所得（Windows 10 / i5-10200H / 64 GB / Node v24.22.1 / Chrome 本机安装版）。
> **未跑过的不写结果。** 命令与输出按原样摘录，数字未做美化。

## M1 · 调研与需求（文档层）

**交付物**：`docs/USER-RESEARCH.md`、`docs/BRIEF.md`、`docs/SCENARIOS.md`、`docs/DIFF-MATRIX.md`、`docs/SPEC.md`、`research/PRIMER-DRAFT.md`、`research/SOURCES-LEDGER.md`

| 要求 | 落在哪 | 关键内容 |
|---|---|---|
| 证据分层 + 缺口 + **0 访谈声明** | `USER-RESEARCH.md` §0/§4/§5 | §0 六行表格把"访谈 0 次 / 问卷 0 份 / 社群语料未做 / 医生 0 次 / 现场 0 次"逐项写死；§4 三层分级；§5 八条缺口 |
| ≥6 条「触发→动作→产物」+ 角色 | `SCENARIOS.md` | **10 条**（一期 8 + 二期 2），每条五层（场景/模块/字段/交互/验收）落地表；角色在 `BRIEF.md` §2 |
| ≥3 条 BA 特有差异 | `DIFF-MATRIX.md` | **4 条**：D1 颜色/数值分轨、D2 术后随访节点日历、D3 生长喂养双轨、D4 移植材料只归集 |
| G1 草案（含出口句登记） | `SPEC.md` §4.1 | 明写取 36 号 §2.2 **第二句**（非肿瘤口径），并解释为什么不照抄肿瘤那句 |
| 来源台账（含弃用留痕） | `SOURCES-LEDGER.md` §1/§2 | **8 条入库**（S01–S08）+ **5 条弃用**（Orphanet JS 挑战页、NCBI reCAPTCHA 页、BC 色卡 PDF 连接超时、medlive 栏目页、转载媒体） |

**未验证**：全部用户画像为推导（零访谈），已在文档里逐条标【推断】/【来源】。

## M2 · 原型 v0.1（代码层）

**交付物**：`prototypes/v0.1/index.html`、`demo-data.js`、`primer-data.js`、`scripts/probe-ba-cdp.mjs`（**本仓新增，未接入 `npm run check` 链**）

**文件指纹（SHA-256 前 24 位，`Get-FileHash` 实测）**

```
prototypes\v0.1\index.html    sha256=f11f82d6625bf3c48529bd95  bytes=96260  lines=1708
prototypes\v0.1\demo-data.js  sha256=be0fa36a6332957a0a088de4  bytes=19623  lines=210
prototypes\v0.1\primer-data.js sha256=b73ce248ca02eeb249f0b1b6 bytes=12822  lines=240
scripts\probe-ba-cdp.mjs      sha256=7b6a2c0ee6e6d85672d15773  bytes=45244  lines=711
```

**版本四处一致**：`VERSION=0.1.0`（`Get-Content VERSION` → `0.1.0`）／`package.json version=0.1.0`／`demo-data.js meta.version=0.1.0`／页面 chip 渲染 `v0.1.0`（CDP `V1` 与 `dump-dom` 都读到）。
**单文件约束**：`index.html` 内**没有** `import`、没有 `fetch`、没有任何 http(s) 资源引用（样式与两个模块全部内联；primer 模块里的 https 只是**来源链接的 href**，不发请求——CDP `B4` 实测外部请求 0 条）。

## M3 · 自检三门（任务指定的三条命令，原文输出）

### ① `npm run check`

```
EXIT=0
✓ 无底本残留（扫了 42 个文件，25 条词表）
SKIP no clinical snapshot found under ...\biliary-atresia-workbench
✓ 链接断言：26 项结构 + 未联网，23 通过，0 失败
✓ 患者可见文案红线：扫描 4 个文件，8 条禁词规则，0 命中
✓ 随包文件占位符 = 0（扫描 20 个文件 / 5 条模式）
✓ 试验匹配契约（2 个 JS 文件扫描：三态词 / 无判读列 / 未核实+快照 / 靶点不进分母）
SKIP 资料目录闸门：尚无「资料目录」能力 … M0 骨架阶段跳过
SKIP 临床试验闸门：本仓尚无临床试验后端（trialMatch / /trials 路由）且 research/ 无试验快照（M0–M4）
SKIP 患者档案闸门：尚无患者/档案功能面 … M0 骨架阶段跳过
SKIP 无 schema 目录（M3 未开始）
SKIP ui-parity：还没有 prototypes/v0.2 或 public/（M0 骨架阶段）
✓ 路由前缀同源：M0 骨架阶段（尚未拆分 lib/identity.js / src/client.js），跳过
```

> 说明：`check` 里 `SKIP` **不是**"通过"。上述 5 个 skip 的原因是**能力尚未实现**（资料目录/患者档案/schema/主体/试验），属 M3–M5；`ui-parity` 需 `public/`，属 M5。
> 与开工基线对比：基线也是 `EXIT=0`，但当时**没有原型**（`prototypes/*/primer-data.js` 不存在，链接断言走 `SKIP`）。本轮把 `primer-links` 从 skip 变成**真跑**：26 项结构 / 23 通过 / 0 失败，且 `L13` 绿。

### ② `npm run audit:loop`

```
EXIT=0
✓ agent-pane-contract    原生 AI 面板静态契约
✓ assertion-strength     断言强度（不许只写存在不写判据）
✓ choice-limit           选择上限一致性
· data-dir               资料目录闸门（… M0 骨架阶段跳过 …）
✓ derivative-leftovers   底本残留扫描
✓ host-contract          宿主合同（businessWidth 0.25–0.7 硬上限）
· patient-create         患者档案闸门（… M0 骨架阶段跳过 …）
✓ placeholder-free       占位符自由（发布包不许留未替换占位符）
✓ primer-links           疾病概要指南原件链接
✓ probe-coverage         探针覆盖（每条判据都要有探针）
✓ route-prefix           UI 路由前缀同源
· schema-words           判读列禁词 + 冻结 sha256 账本（无 schema 目录（M3 未开始））
✓ smoke-activate         激活烟测（apply() + 宿主 7 条校验）
✓ static-refs            静态引用完整性
· trial-chain            临床试验四段 / 裁剪证据（… M0–M4 …）
✓ trial-matching         35 号试验匹配（分母行 + pct 守卫）
· trial-snapshot         临床快照 JSONL/SQLite 一致性（no clinical snapshot found …）
· ui-parity              ui-parity（public/ 与原型定点移植）（… M0 骨架阶段 …）
✓ version-literal        页面版本字面量与服务端同源
✓ wording                患者可见文案红线
✓ workbench-package      装包合同（能否装进宿主）

15 pass / 6 skip / 0 fail（共 21）
结论：无 fail。skip 项按各自 reason 判定（缺能力/未到阶段），不是"已通过"。
```

> 对比基线（本轮开工时）：**14 pass / 7 skip / 0 fail**。变化是 `primer-links` 由 **skip → pass**（因为本轮真的写出了 `primer-data.js` 并让它过了 26 项链接断言）。

### ③ `node scripts/check-primer-links.mjs`

```
EXIT=0
PASS  L7 definition.sources[0]（中国当代儿科杂志） kind=fulltext
PASS  L1 definition.sources[0]（中国当代儿科杂志） ✓
PASS  L2 definition.sources[1]（国家卫生健康委等 6 部门） 二次来源 ✓
PASS  L8 evidence.table[0] 未取得原件·二次来源可点 ✓
PASS  L8 evidence.table[1] 未取得原件·二次来源可点 ✓
PASS  L8 evidence.table[2] 未取得原件·二次来源可点 ✓
PASS  L3 evidence.table[3] ✓
PASS  L3 evidence.table[4] ✓
PASS  L13 landscape 固定出口 ✓

✓ 链接断言：26 项结构 + 未联网，23 通过，0 失败
```

其中 **L13** 是本项目最关键的一条：`landscape.points` 末条同时含
「不代表任何一项适合你」「需要问你的医生」与登记口径「按受累器官与病情轻重排列」——
**没有走 `ordering.mode=source-order` 的降级分支**，是正路通过。

> 未做 `--http` 实测：本轮 `check` 链里的是静态断言。原因见 M6 未验证清单第 3 条（三条来源站对脚本 403/412，`--http` 只会得到 WARN 而不是有效结论；原件可达性已在 `SOURCES-LEDGER.md` §1 用 HEAD/GET 单独实测并记录状态码）。

## M4 · 浏览器自检（真实执行，带数字）

### 4.1 `chrome --headless=new --dump-dom`

```
CHROME_EXIT=0
title       = 小黄宝 AtrePal · 先天性胆道闭锁家长工作台（原型 v0.1.0）
DOM chars   = 108038
version chip= v0.1.0
tab buttons = 7      ← 含脚本里 1 处字符串出现；真实 DOM 为 6（CDP V3 实测）
metric cards= 8      ← 含脚本里 1 处字符串；真实 DOM 为 7（CDP M1 实测）
mgroups     = 4      ← 含脚本里 1 处；真实 DOM 为 3（CDP M1 实测）
chart svg   = 2      ← 含 JS 里 id 字符串；真实 svg 为 1
primer entry= 9      ← 属性/选择器字符串合计
inert attrs = 12
```

> `--dump-dom` 是**原始字符串统计**，会把内联脚本里的选择器与模板也算进去。真实 DOM 计数一律以 CDP 断言为准（下面 4.2）。

### 4.2 `node scripts/probe-ba-cdp.mjs`（CDP 直连，61 条断言）

```
✓ CDP 断言：61 条，61 通过，0 失败
  页面：/E:/Development/xyb-dsh-插件生态/biliary-atresia-workbench/prototypes/v0.1/index.html
EXIT=0
```

分组与关键实测量（原文摘录）：

```
B1-B4   两套数据文件加载（demo=true / primer=true）；档案 A,B；四段 id = definition,evidence,landscape,trend；
        零外链：请求 3 条，外部 0 条
V1-V4   版本 chip v0.1.0；chip 在首屏（1235,19 53x25）；页签 6 项；①–⑤ 标题齐全
M1-M10  7 张卡 / 3 组；初始 aria-pressed 全 false；transform-style=preserve-3d；未翻面时背面带 inert；
        翻面前后 rect 一致（276px → 276px）；翻面 transform 含 matrix3d；翻一张不影响其他（其余 6 张仍 false）；
        翻面后背面 inert=false / 正面退出；背面 71 字；回翻 pressed=false 且高度 276px
C1-C9   role=img + aria「每条线按该指标自身全部记录范围缩放，不代表不同指标数值可比」；不可比说明可见；
        图例 3 条全带"全期"；标签 3 = 线 3；标签不越界；关事件条后 d 逐字不变（长度 122）；
        泳道消失；全部窗 10 点 → 近 3 月 7 点、data-window=3m；比较前先证点数 > 0
R1-R3   单点不连线文案出现；线 2 / 点 6（卧位单点组无 path）；身高图例 2 条（卧位/站位各一条）
S1-S2   切档案后状态行含"小舟"、不含"小满"；翻面状态由 true,false×6 → 全 false
A1-A10  返回+关闭双入口；标题=复诊准备清单；面板 1408x868（视口 1440x900）；压入 #page=visit-prep；
        scrollBy 后 scrollY=0（背景锁）；390 宽面板 docW=390；Esc 后 depth=0、hidden=true；
        焦点回 BUTTON（触发元素）；滚动 400 → 400；深链刷新后 depth=1、标题含"一图秀"；
        减少动效下 opacity=1、dashoffset=0px、面板 h=868
P1-P10  入口 2 个且都可见；aria 说明四段；四段顺序=定义|医学资料规范和指南情况|目前治疗全景概要|发展趋势；
        面板 1408x868（96.4% 视口）；返回+✕；hash=#disease-primer 且 back() 后 hidden=true；
        16 条 https 来源、非 https 0；四段 4、趋势禁词命中 0；
        排版对齐 1440/900/390 三档：左基线差 0.0px、右边界极差 0.0px、表格可滚动；
        Esc 后 hidden=true、焦点=BUTTON#home
T1-T3   背景色 rgb(250,247,240) → rgb(20,24,29) → rgb(253,248,233)（3 套主题）；大字 14px → 16.1px（--tz=1.15）；
        减少动效 transitionDuration=1e-06s、mode=reduce、翻面仍生效
W1-W2   390 宽：home/stool/growth/followup/prep/primer 全部 390/390；
        1440 宽：全部 1440/1440（零横向溢出）
N1-N2   6 页签正文 2415 / 755 / 755 / 544 / 681 / 636 字；整轮 0 条未捕获异常
```

**反向对照**：`node scripts/probe-ba-cdp.mjs --self-test` → `EXIT=0`

```
✓ 反向对照 1/3：外链期待不可满足（断言有牙齿）
✓ 反向对照 2/3：页签数期待不可满足（断言有牙齿）
✓ 反向对照 3/3：清空页面后页签数归零（证明读数来自真实 DOM）
✓ self-test：3 条反向对照全部按预期报红
```

**本轮被断言抓出并当场修掉的 3 个真缺陷 + 2 个探针自身缺陷**（详见 `docs/PROTOTYPE-REVIEW.md` §3.2）：

| # | 断言 | 现象 | 根因 | 修法 |
|---|---|---|---|---|
| 1 | T1/T2/T3 全红 | 主题/字号/动效点了没反应 | 设置抽屉用了 `data-open` 属性，撞上全局委托里的「整页视图入口」选择器 | 抽屉改 `data-drawer` |
| 2 | P10 焦点跑偏 | Esc 后焦点落在无关 BUTTON | 内联 page-view 的 `applyDepth(0)` 无条件 `teardown()` → 抢回旧触发元素 | 只在 overlay 本来开着时收尾 |
| 3 | C6 曲线 d 变了 | 关事件条后曲线形状变 | 时间域混入事件日期，关条即改坐标轴 | 时间域只由数据点决定 + 越界 clamp |
| 4 | A7b（探针） | 深链 BA=undefined | `about:blank → file://#hash` 被本机 Chrome 中止 | 改走 hash + `Page.reload()` |
| 5 | P6（探针） | history.length 6→6 | 同文档频繁 pushState 被 Chrome 节流 | 判据改 hash + back() 行为 |

## M5 · 家族一致性（`npm run audit`，**未通过，如实登记**）

本轮**没有**为了让它变绿去改 `scripts/`、`lib/`、`package.json` 检查链——任务明确禁止改门禁，且这些是 M2/M3/M5 的活。
同族样板（`alagille-workbench`、`rett-workbench`）跑同一脚本同为 8 条里程碑项失败，本仓与它们同基线。
本文件**不贴**未亲手跑过的 conformance 数字：本轮未执行 `node scripts/check-conformance.mjs`（任务给的三条命令不含它，且改动范围不涉及它判定的里程碑项）。若要作为交付前门禁，需单独跑并登记，**本轮状态记为"未执行"**。

## M6 · 未验证清单（汇总，逐条给原因）

| # | 项 | 原因 |
|---|---|---|
| 1 | DSH Desktop 装机与真机加载 | 未打包、未安装；本轮任务只到"可交互原型 + 自检全绿"，无装机授权 |
| 2 | `npm run audit`（conformance）全绿 | **未执行**（见 M5）；判定项多为 M2–M5 里程碑，本轮不涉及 |
| 3 | `check-primer-links.mjs --http` 联网实测 | 三条来源站对脚本 403/412（卫健委 412、两处期刊 403），`--http` 只会得到 WARN；可达性已在 `SOURCES-LEDGER.md` 逐条用 HEAD/GET 记录 |
| 4 | 空时间窗空态（CDP 未覆盖的那条） | 两套档案在 3/6/12 月窗内每个指标都至少 1 条记录，造不出自然空窗口；代码有 `.empty-state` 分支但**未经浏览器验证** |
| 5 | 真实设备（Safari / iOS / 安卓平板 / 读屏软件） | 只测 Chromium 桌面 + CDP 模拟 390/1440 |
| 6 | 独立模型设计 review | 未执行，`docs/DESIGN-REVIEW.md` 保持空模板 |
| 7 | 医学措辞审校 | 无医生参与 |
| 8 | 指南正文条款正确性 | **拿不到原件**（403/412），本台刻意不引正文，只引版本与编号——所以"条款正确性"不在可验范围 |
| 9 | 用户可用性 | 零访谈（`USER-RESEARCH.md` §0） |

---

## 验收方独立复核（lead，2026-11-25）

> 证据产生者 ≠ 检查者（LESSONS L114）。上文的开发方记录保留不动；以下是验收方**自己跑**的结果，两者独立。

| 命令 | 我的实测 |
|---|---|
| `npm run check` | **exit 0** |
| `npm run audit:loop` | **15 pass / 6 skip / 0 fail（共 21）**，exit 0 |
| `node scripts/check-primer-links.mjs` | **26 项断言 → 23 通过 / 0 失败**，exit 0 |
| `node scripts/probe-cdp-universal.mjs` | **11 条断言 → 11 通过 / 0 失败**，exit 0 |

零依赖 CDP 探针 11 条断言含义：B1 JS 执行 / B2 零外部请求 / B3 无 import 与 fetch / B4 页签数 ≥5 /
B5 `preserve-3d` / B6 图表 svg / B7 history 导航 / B8 减少动效下曲线可见 / B9 390 与 1440 无整页横向溢出 / B10 版本 chip。

### 更正一处我自己的错误记录

我在 2026-11-25 收口时曾在本文件写下「**`docs/DIFF-MATRIX.md` 缺失，尚不具备提交 G1 评审条件**」——
**该判断是错的**。真实情况：开发方在我检查之后写入了该文件（8290 B，含 D1–D4 四条差异），且已随提交入库
（远端 `docs/DIFF-MATRIX.md` = 8290 B 可查）。我据此撤回缺口结论。

教训：**收口前应重新核对工作区，而不是沿用几分钟前的旧快照下结论**——子 agent 仍在工作时尤其如此。
此条已回填到脚手架 `docs/BATCH-CLAIM-SOP.md` 的坑 11 附近。

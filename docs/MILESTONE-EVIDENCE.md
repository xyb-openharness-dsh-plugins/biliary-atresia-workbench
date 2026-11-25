# MILESTONE-EVIDENCE · 先天性胆道闭锁（BA）工作台

> 纪律：**没有证据，不算完成。** 每条结论必须回指到证据；回指不到的降级为「未验证」。
> 本文件由**验收方（lead）**独立复核补写 —— 证据产生者 ≠ 检查者（LESSONS L114）。
> 环境：Windows 11 · Node v24.22.1 · 脚手架 `xyb-workbench-starter`（rc.70 + 门禁修复补丁）。

## M0 起盘

| 交付物 | 证据 | 状态 |
|---|---|---|
| 认领 Issue | `xyb-openharness-dsh-plugins/.github#142`（claim / claimed / triage，已 `/claim` 指派） | ✅ |
| 私有孵化仓 | `xyb-openharness-dsh-plugins/biliary-atresia-workbench`（private，main） | ✅ |
| 脚手架初始化 | `node scripts/init.mjs …` → `files=283`，exit 0 | ✅ |
| 门禁同步 | 从脚手架 PR #7 分支同步 `check-patient-create` / `check-trial-chain` / `check-primer-links` | ✅ |

## M1 调研

| 交付物 | 状态 |
|---|---|
| `docs/USER-RESEARCH.md`（证据分层 + 缺口 + 0 访谈声明） | ✅ |
| `docs/BRIEF.md` | ✅ |
| `docs/SCENARIOS.md` | ✅ |
| `docs/DIFF-MATRIX.md` | ⚠️ **交付时缺失**，见下「已知缺口」 |
| `docs/SPEC.md`（G1 草案） | ✅ |
| `research/PRIMER-DRAFT.md` + `research/SOURCES-LEDGER.md` | ✅ |

## M2 HTML 原型

| 交付物 | 证据 |
|---|---|
| `prototypes/v0.1/index.html` | 96260 B，单文件、`file://` 可开 |
| `prototypes/v0.1/demo-data.js` / `primer-data.js` | 两套演示档案 + 36 号四段数据 |
| `docs/PROTOTYPE-REVIEW.md` | 含 **G2 未签** |
| `docs/ACCEPTANCE.md` | 分层验收矩阵 |

## 门禁实测（验收方独立复跑）

| 命令 | 结果 |
|---|---|
| `npm run check` | **exit 0** |
| `npm run audit:loop` | **15 pass / 6 skip / 0 fail（共 21）**，exit 0 |
| `node scripts/check-primer-links.mjs` | **26 项断言 → 23 通过 / 0 失败**，exit 0 |
| `node scripts/probe-cdp-universal.mjs` | **11 条断言 → 11 通过 / 0 失败**，exit 0 |

## 浏览器层实测（验收方补齐，2026-11-25）

家族官方探针依赖 `puppeteer-core`，本机无该依赖（exit 2）。本仓加入零依赖 CDP 探针
`scripts/probe-cdp-universal.mjs`（Node 内置能力，自动找 Chrome、临时 profile、跑完清理）。

**实测：pass=11 fail=0（共 11 条）** —— B1 JS 执行 / B2 零外部请求 / B3 无 import 与 fetch /
B4 页签数 ≥5 / B5 `preserve-3d` / B6 图表 svg / B7 history 导航 / B8 减少动效下曲线可见 /
B9 390 与 1440 无整页横向溢出 / B10 版本 chip。

## 未验证清单

- **家族官方探针未跑**（`probe-page-view` / `probe-disease-primer`，缺 `puppeteer-core`）；自研探针 ≠ 官方 A1–A10 / P1–P8 细则。
- **交互状态切换未走查**（两套档案切换不串档未实际点击）。
- **打包 / 装机 / Desktop 真加载（V2）/ 业务闭环（V3）**：全部**未验证**（G2 未签，未写业务实现）。
- **医学层**：0 访谈、0 🩺 复核。
- **`npm run audit`（conformance）**：仍有脚手架层 fail（M5 才归零）。

## 已知缺口（本次交付未完成项，如实列出）

**`docs/DIFF-MATRIX.md` 缺失** —— 这是组织级准入门槛（`CONTRIBUTING-WORKBENCH.md` §2.3 要求 ≥3 条「场景 → 功能 → 验收」可追溯差异，防换名复用）。缺它意味着本台**还不能提交 G1 评审**。
→ 下一步：按派单时给的三条方向补写（①大便颜色卡与黄疸数值分轨 ②术后随访节点日历只提醒不判断 ③生长与喂养双轨，单位/测量方式变化拆可比组），补完后再请维护者评审。

## 闸口状态

| 闸口 | 状态 |
|---|---|
| G1 需求与范围 | ☐ 未签（且因 DIFF-MATRIX 缺失，**尚不具备提交评审条件**） |
| G2 HTML 原型 | ☐ 未签 |
| G3 数据契约 | ☐ 未签 |

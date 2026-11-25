# SOURCES-LEDGER · 先天性胆道闭锁（BA）来源台账

> 用途：`research/PRIMER-DRAFT.md` 与 `prototypes/v0.1/primer-data.js` 里每一句事实的来源出处，逐条可复算。
> 规范：`docs/36-DISEASE-PRIMER.md` §2.5（原件必须可点，且点的必须是文件本身）、§2.4（未取得原件必须写明）。
> 实测日期：**2026-11-25**（本机 Windows / PowerShell 7 / `Invoke-WebRequest`，HEAD 或 GET 实测状态码与 content-type）。
> **本轮的检索一律由我自己发起**：先搜索定位，再逐条打开；没有打开过的页面不写内容，打不开的写"打不开"。

## 1. 入库来源（S 编号）

| 编号 | 机构 / 作者 | 文件全名 | 版本 / 年份 | 取得状态 | 链接 | `kind` | 本轮实测 | 本台用途 |
|---|---|---|---|---|---|---|---|---|
| **S01** | 国家卫生健康委员会（医政司） | 《86 个罕见病病种诊疗指南（2025 年版）》通知（国卫办医政函〔2025〕252 号），其中含「先天性胆道闭锁诊疗指南（2025 版）」 | 2025-06-17 印发；2025-07-10 公开 | **未取得原件**：`www.nhc.gov.cn` 对本机脚本返回 **HTTP 412**（反爬），附件 PDF 未下载 | 官方发布页（中国政府网转载全文通知）：<https://www.gov.cn/zhengce/zhengceku/202507/content_7031426.htm> | `hub`（通知页，不是指南正文） | **200 / text/html**（2026-11-25） | ②段「指南情况」的**权威依据**：本台只引"病种名 + 目录编号 + 指南版本"，不复制正文 |
| **S02** | 《临床肝胆病杂志》 | 《先天性胆道闭锁诊疗指南（2025 版）》二次发表（国家卫健委组织制定） | 2025；41(9):1759-1761；DOI `10.12449/JCH250908` | **未取得原件**：`lcgdbzz.org` 对本机脚本返回 **HTTP 403**（反爬），全文页未读到 | <https://lcgdbzz.org/cn/article/doi/10.12449/JCH250908> | `fulltext`（期刊全文页；本轮**未读到正文**，仅读到检索摘要） | **403**（HEAD，2026-11-25） | ②段「指南情况」行；摘要层面确认「含先天性胆道闭锁等 5 种罕见肝胆疾病」这一事实 |
| **S03** | 中华医学会小儿外科学分会肝胆外科学组 / 中国医师协会器官移植医师分会儿童器官移植学组 | 《胆道闭锁诊断及治疗指南（2018 版）》 | 2018 版；临床肝胆病杂志 2019;35(11) 刊载；DOI `10.3969/j.issn.1001-5256.2019.11.009` | **未取得原件**：`lcgdbzz.com` 对本机脚本返回 **HTTP 403** | <https://lcgdbzz.com/cn/article/doi/10.3969/j.issn.1001-5256.2019.11.009> | `fulltext`（同上，未读到正文） | **403**（HEAD，2026-11-25） | ②段「指南情况」行的**上一版国内学会指南**，用于「发展趋势」里的版本更替事实 |
| **S04** | 王衍夫、富建华、张志波（中国医科大学附属盛京医院） | 《胆道闭锁的诊断及治疗新进展》 | 中国当代儿科杂志 2022;24(11):1269-1274；DOI `10.7499/j.issn.1008-8830.2205180`；PMID 36398555 | **原件已取得**（PMC 全文页可读） | <https://pmc.ncbi.nlm.nih.gov/articles/PMC9678063/> | `fulltext` | **200 / text/html; charset=utf-8**（2026-11-25） | ①段定义、③段治疗全景区分（Kasai 序贯手术 → 移植）、诊断标志物（MMP-7）与影像（肝弹性成像）的表述依据 |
| **S05** | Hsiao CH, Chang MH, Chen HL, et al.（台湾婴儿大便颜色卡研究组） | *Universal screening for biliary atresia using an infant stool color card in Taiwan* | Hepatology 2008;47(4):1233-1240；PMID 18306391 | **未取得原件**（PubMed 摘要页，非全文） | <https://pubmed.ncbi.nlm.nih.gov/18306391/> | `fulltext`（摘要页；据二次来源，正文未取得） | **203 / text/html**（2026-11-25） | **D1 大便颜色卡**的依据：全国筛查体系自 2004 年把颜色卡并入儿童健康手册；检测敏感度 2004 年 72.5% → 2005 年 97.1% |
| **S06** | Lien TH, Chang MH, et al.（同上研究组） | *Effects of the infant stool color card screening program on 5-year outcome of biliary atresia in Taiwan* | Hepatology 2011（PMID 21140377；DOI 10.1002/hep.24023） | **未取得原件**（PubMed 摘要页） | <https://pubmed.ncbi.nlm.nih.gov/21140377/> | `fulltext`（摘要页） | **203 / text/html**（2026-11-25） | 颜色卡筛查与 5 年结局相关的**事实陈述**（只写"该研究报道了…"，不写因果结论） |
| **S07** | ClinicalTrials.gov（美国国立医学图书馆 NLM） | 注册库检索：`cond=Biliary Atresia` | 检索日 **2026-11-25**；API 版本标识 `versionHolder=2026-11-24` | **自采快照**（一手）：本次调用 API v2 取回 `totalCount` | 检索页 <https://clinicaltrials.gov/search?cond=Biliary%20Atresia>；机读取数 <https://clinicaltrials.gov/api/v2/studies?query.cond=Biliary+Atresia&pageSize=1&countTotal=true> | `registry` | 检索页 **200**；API **200**，`totalCount = 82` | ④段「发展趋势」第 3 类（在研登记规模）：**登记 82 条**，只报数量，不报"即将上市" |
| **S08** | 国家卫生健康委等 6 部门 | 《第二批罕见病目录》（国卫医政发〔2023〕26 号） | 2023-09-18 发布 | **未取得原件**（目录 PDF 未下载；条目内容据二次来源） | 二次来源：<https://www.gov.cn/zhengce/zhengceku/202507/content_7031426.htm>（同一部委发布链上的 2025 指南通知，其中引用该目录） | `hub` | **200 / text/html**（2026-11-25） | ①段分类口径与「目录第 16 项」的编号依据（**序号 16 = 先天性胆道闭锁 / Congenital biliary atresia**，据二次来源核对） |

> 说明（**不粉饰**）：S01 / S02 / S03 / S08 的**原件我一份都没拿到**——两个期刊站与卫健委站对脚本一律 403/412。
> 所以本台在这四份文件上只做两件事：**引病种名、目录编号、指南版本与印发日期**，**不引用任何一条正文条文、不复制指南段落**。
> 需要正文时，界面给的是官方入口页链接，读者自行打开。

## 2. 未采用 / 弃用候选（留痕，避免下一轮重走）

| 候选 | 链接 | 实测 | 弃用理由 |
|---|---|---|---|
| Orphanet 疾病页（BA） | <https://www.orpha.net/en/disease/detail/30391> | **200，但 `<title>` 是 `Vérification de la connexion…`**（JS 挑战页） | 脚本读到的是挑战页不是疾病页；且未核实 30391 是否确为 BA 的 ORPHA 码 → **不写进数据，避免假直链** |
| NCBI Bookshelf 章节 | <https://www.ncbi.nlm.nih.gov/books/NBK579465/> | **200，`<title>` 是 `Checking your browser - reCAPTCHA`** | 同上；且未确认该 NBK 号对应哪一章 |
| BC 婴儿大便颜色卡 PDF（加拿大 Perinatal Services BC） | `https://www.perinatalservicesbc.ca/Documents/Screening/BiliaryAtresia/BA_Stool_Card_Print_2023Jan.pdf` | **连接超时**（本机到该域不可达，HTTPS 握手失败） | 拿不到的 PDF 不写进 `kind:'pdf'`——那会变成"声称取得原件" |
| 医脉通「2025 日本临床实践指南：胆道闭锁（第2版）」栏目页 | `medlive.cn` 站内 | 检索摘要可见，栏目页未逐条打开 | 属学会/资讯栏目页（`hub`），且我**没读到指南正文** → 只在 `SOURCES-LEDGER` 记"存在"，不进 `primer-data.js` 的②段表格 |
| 百度健康 / 知乎 / 新浪 / 药企新闻稿（第二批目录解读） | — | 检索摘要可读 | 二次转载，非机构原件；仅用于**交叉核对目录序号**，不作引用来源 |

## 3. 引用纪律（写给自己，也是给评审看的）

1. **只引病种名 / 目录编号 / 指南版本 / 印发日期**，任何一句治疗细节都不从"没打开过的原件"里抄。
2. 「取得原件」= 我**亲眼读到过**那一页的正文。`PMC9678063` 是我唯一读到的全文级来源。
3. 摘要页（PubMed）**不算全文**：它只能支撑"该研究报道了什么"，不能支撑具体数字之外的机制解释。
4. 自采登记数据（S07）算一手，但**只报数量**；检索式、检索日期、API 地址一并记在这里，别人可以复算。
5. 数字一律带口径：`82 条`是 `cond=Biliary Atresia` 的命中数（含已完成的旧登记），**不等于"在研 82 项"**——界面文案按后者的口径写会被我判成失真。

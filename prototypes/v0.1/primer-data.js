/* 小黄宝 AtrePal · 疾病概要数据（唯一源）
 * 规范：docs/36-DISEASE-PRIMER.md；本项目实例说明见 docs/DISEASE-PRIMER.md、research/PRIMER-DRAFT.md。
 * 四段 id 固定：definition / evidence / landscape / trend。
 * landscape 段除 exit 外**必须有 points 数组**，且数组内含排序口径句与固定出口句（闸门 L13 只扫 intro/points/groups）。
 * 本仓取 36 号 §2.2 第二句（非肿瘤口径）：BA 没有肿瘤那种病期与治疗线序，照抄肿瘤句属失真。
 * 全部事实来自 research/SOURCES-LEDGER.md 的 S01–S08；未取得原件的行明确写"未取得原件"。
 */
window.DISEASE_PRIMER = {
  brand: '小黄宝 AtrePal',
  name: '先天性胆道闭锁',
  en: 'Biliary Atresia（CBA / BA）',
  updated: '2026-11-25',
  note: '这是公开信息的整理，属于解释：说明这个病是什么、依据哪些文件、指南里列了哪些手段类别、这些年发生了什么变化。它不是对你孩子情况的判断，也不构成任何建议。',
  sections: [
    {
      id: 'definition',
      title: '定义',
      intro: '先天性胆道闭锁是婴儿期的肝胆疾病：肝内与肝外胆管发生进行性炎症与纤维化，胆道通畅性受损，胆汁不能正常排入肠道。它是婴儿梗阻性黄疸的主要病因之一。',
      points: [
        '分类口径：列入《第二批罕见病目录》第 16 项（先天性胆道闭锁 / Congenital biliary atresia），2023-09-18 由 6 部门联合发布。',
        '文献里"分型（按闭锁部位）"、"就诊年龄"、"手术时机"是三件分开记录的事；本台不列各型定义，也不做分型判断。',
        '本台能存的是：住院与手术记录里医生写的原文、报告原文摘录、日期与地点；不能存的是"这属于哪一型"这种结论。'
      ],
      sources: [
        {
          org: '中国当代儿科杂志',
          doc: '胆道闭锁的诊断及治疗新进展（王衍夫、富建华、张志波）',
          version: '2022;24(11):1269-1274',
          original: true,
          kind: 'fulltext',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9678063/',
          page: '页码待核',
          note: '本轮唯一读到正文的全文级来源'
        },
        {
          org: '国家卫生健康委等 6 部门',
          doc: '第二批罕见病目录（国卫医政发〔2023〕26 号）',
          version: '2023-09-18',
          original: false,
          secondaryUrl: 'https://www.gov.cn/zhengce/zhengceku/202507/content_7031426.htm',
          note: '目录 PDF 未下载；序号 16 据二次来源核对'
        }
      ]
    },
    {
      id: 'evidence',
      title: '医学资料规范和指南情况',
      intro: '下面这张表是本台引用的全部规范性文件。**没有一份原件是我读到过正文的**（两个期刊站与卫健委站对脚本一律 403/412），所以本台只用它们的三项信息：病种名、目录编号、指南版本与印发日期；正文条文一句都不复制。',
      table: {
        head: ['机构', '文件', '版本 / 年份', '原件', '本台用途'],
        rows: [
          [
            '国家卫生健康委员会（医政司）',
            '《86 个罕见病病种诊疗指南（2025 年版）》中的「先天性胆道闭锁诊疗指南（2025 版）」',
            '2025-06-17 印发 / 2025-07-10 公开（国卫办医政函〔2025〕252 号）',
            {
              text: '未取得原件（官网对本机脚本返回 412，附件未下载）· 官方发布页 ↗',
              original: false,
              secondaryUrl: 'https://www.gov.cn/zhengce/zhengceku/202507/content_7031426.htm'
            },
            '只引病种名、版本、印发日期三项'
          ],
          [
            '临床肝胆病杂志',
            '《先天性胆道闭锁诊疗指南（2025 版）》二次发表',
            '2025；41(9):1759-1761（DOI 10.12449/JCH250908）',
            {
              text: '未取得原件（期刊站 403）· 期刊页 ↗',
              original: false,
              secondaryUrl: 'https://lcgdbzz.org/cn/article/doi/10.12449/JCH250908'
            },
            '交叉核对"2025 版包含 BA"这一事实'
          ],
          [
            '中华医学会小儿外科学分会肝胆外科学组 等',
            '《胆道闭锁诊断及治疗指南（2018 版）》',
            '2018 版（临床肝胆病杂志 2019;35(11)）',
            {
              text: '未取得原件（期刊站 403）· 期刊页 ↗',
              original: false,
              secondaryUrl: 'https://lcgdbzz.com/cn/article/doi/10.3969/j.issn.1001-5256.2019.11.009'
            },
            '发展趋势里版本更替的前一个节点'
          ],
          [
            '中国当代儿科杂志（王衍夫、富建华、张志波）',
            '《胆道闭锁的诊断及治疗新进展》',
            '2022;24(11):1269-1274',
            {
              text: '已取得：PMC 全文页',
              kind: 'fulltext',
              url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9678063/'
            },
            '诊断与治疗全景的综述级依据（不当指南写）'
          ],
          [
            'ClinicalTrials.gov（美国国立医学图书馆）',
            '注册库检索：cond=Biliary Atresia',
            '检索日 2026-11-25（数据版本 2026-11-24）',
            {
              text: '自采快照：检索页 ↗',
              kind: 'registry',
              url: 'https://clinicaltrials.gov/search?cond=Biliary%20Atresia'
            },
            '发展趋势第 3 类：登记规模只报数量'
          ]
        ]
      },
      sources: [
        {
          org: '国家卫生健康委员会',
          doc: '86 个罕见病病种诊疗指南（2025 年版）通知',
          version: '国卫办医政函〔2025〕252 号',
          original: false,
          secondaryUrl: 'https://www.gov.cn/zhengce/zhengceku/202507/content_7031426.htm',
          note: '文件本身未取得；官方发布页可点'
        },
        {
          org: 'ClinicalTrials.gov',
          doc: 'cond=Biliary Atresia 检索结果',
          version: '2026-11-25 检索',
          original: true,
          kind: 'registry',
          url: 'https://clinicaltrials.gov/search?cond=Biliary%20Atresia',
          note: '自采快照；第三方原件未存档'
        }
      ]
    },
    {
      id: 'landscape',
      title: '目前治疗全景概要',
      intro: '下面按受累环节与病情轻重分组，每组只写指南与文献里列过的**手段类别**——不写药名、不写剂量、不写疗程、不写手术指征。',
      groups: [
        {
          label: '① 胆道引流（手术这一类）',
          points: ['Kasai 肝门空肠吻合术这一术式类别：文献把它描述为序贯方案里的第一步手术。是否做、何时做、做成什么样，属于外科团队判断。']
        },
        {
          label: '② 术后药物（类别）',
          points: ['抗感染与减轻炎症这两类药物的**类别**。具体品种、剂量、疗程本台不写、不换算、不提示加减。']
        },
        {
          label: '③ 营养与生长支持（照护类别）',
          points: [
            '特殊配方与热量强化、中链脂肪（MCT）类补充、脂溶性维生素补充这些**照护类别**。',
            '本台只记录"用了什么、怎么吃、吃了多久"，不做剂量换算，也不判断够不够。'
          ]
        },
        {
          label: '④ 并发症处理（类别）',
          points: ['胆管炎等并发症的抗感染、引流/内镜等处理**类别**。本台只记录"发生过几次、当时怎么处理的原文"。']
        },
        {
          label: '⑤ 肝移植（终末期手段类别）',
          points: ['Kasai 手术未能建立有效胆汁引流、或肝功能进行性丧失时的手段类别。评估与指征属移植团队判断，本台只做材料归集。']
        }
      ],
      points: [
        'E1 胆道引流（手术这一类）：Kasai 肝门空肠吻合术这一术式类别，文献描述为序贯方案第一步。',
        'E2 术后药物（类别）：抗感染与减轻炎症两类药物的类别；不写品种、剂量、疗程。',
        'E3 营养与生长支持（照护类别）：特殊配方与热量强化、中链脂肪（MCT）类补充、脂溶性维生素补充。',
        'E4 并发症处理（类别）：胆管炎等并发症的抗感染、引流/内镜等处理类别。',
        'E5 肝移植（终末期手段类别）：Kasai 未能建立有效引流或肝功能进行性丧失时的类别。',
        '以上是文献与指南里列出的手段类别，按受累器官与病情轻重排列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。'
      ],
      exit: '以上是文献与指南里列出的手段类别，按受累器官与病情轻重排列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。',
      sources: [
        {
          org: '中国当代儿科杂志',
          doc: '胆道闭锁的诊断及治疗新进展',
          version: '2022;24(11):1269-1274',
          original: true,
          kind: 'fulltext',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9678063/',
          page: '页码待核'
        },
        {
          org: '国家卫生健康委员会',
          doc: '先天性胆道闭锁诊疗指南（2025 版）',
          version: '2025 版',
          original: false,
          secondaryUrl: 'https://www.gov.cn/zhengce/zhengceku/202507/content_7031426.htm',
          note: '只引版本，不引正文条文'
        }
      ]
    },
    {
      id: 'trend',
      title: '发展趋势',
      intro: '这一段只写**已经发生的事实**，每条都带日期或版本号。没有展望、没有推荐、没有优劣比较。',
      points: [
        '指南版本更替：国内由 2018 年中华医学会小儿外科学分会《胆道闭锁诊断及治疗指南（2018 版）》，到 2025-06-17 国家卫生健康委组织制定的《86 个罕见病病种诊疗指南（2025 年版）》内含「先天性胆道闭锁诊疗指南（2025 版）」，2025-07-10 公开。',
        '分类体系更新：先天性胆道闭锁于 2023-09-18 列入《第二批罕见病目录》，为该目录第 16 项。',
        '在研登记的规模：截至 2026-11-25，ClinicalTrials.gov 以 cond=Biliary Atresia 检索命中 82 条登记（含已完成的历史登记）。这里只报"命中多少条"，不报"在研多少项"，也不推测何时有结果。',
        '筛查项目的事实：台湾自 2004 年起把婴儿大便颜色卡并入儿童健康手册做全国筛查，该研究报道检出敏感度由 2004 年 72.5% 升至 2005 年 97.1%；相关 5 年结局分析于 2011 年发表。'
      ],
      sources: [
        {
          org: '国家卫生健康委员会',
          doc: '86 个罕见病病种诊疗指南（2025 年版）通知',
          version: '2025-07-10 公开',
          original: false,
          secondaryUrl: 'https://www.gov.cn/zhengce/zhengceku/202507/content_7031426.htm'
        },
        {
          org: '中华医学会小儿外科学分会肝胆外科学组 等',
          doc: '胆道闭锁诊断及治疗指南（2018 版）',
          version: '2018 版',
          original: false,
          secondaryUrl: 'https://lcgdbzz.com/cn/article/doi/10.3969/j.issn.1001-5256.2019.11.009'
        },
        {
          org: 'Hepatology（Hsiao CH, Chang MH, et al.）',
          doc: 'Universal screening for biliary atresia using an infant stool color card in Taiwan',
          version: '2008;47(4):1233-1240',
          original: false,
          secondaryUrl: 'https://pubmed.ncbi.nlm.nih.gov/18306391/',
          note: '仅读到摘要页，未取得全文'
        },
        {
          org: 'Hepatology（Lien TH, Chang MH, et al.）',
          doc: 'Effects of the infant stool color card screening program on 5-year outcome of biliary atresia in Taiwan',
          version: '2011',
          original: false,
          secondaryUrl: 'https://pubmed.ncbi.nlm.nih.gov/21140377/',
          note: '仅读到摘要页，未取得全文'
        },
        {
          org: 'ClinicalTrials.gov',
          doc: 'cond=Biliary Atresia 检索结果',
          version: '2026-11-25 检索',
          original: true,
          kind: 'registry',
          url: 'https://clinicaltrials.gov/search?cond=Biliary%20Atresia',
          note: '自采快照；命中 82 条'
        }
      ]
    }
  ]
}

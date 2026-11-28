/* 小胆宝 BaPal · 先天性胆道闭锁（Biliary Atresia，BA · 罕见病 R3 #16）演示数据（prototypes/v0.1 & SQLite 唯一同源种子）
 * 诚实声明：0 患者访谈 · 0 临床审核；以下双患儿家长代记档案均为贴合《先天性胆道闭锁诊疗指南（2025版）》与《2018版小儿外科指南》的虚构合成示例。
 */
;(function (global) {
  'use strict'

  var TODAY = '2026-11-28'

  var STOOL_PALETTE = [
    { num: 1, label: '1号 陶土白', swatch: '#f3efe6', group: '1–3号 胆汁排泄受阻预警区' },
    { num: 2, label: '2号 灰白', swatch: '#e5e0d4', group: '1–3号 胆汁排泄受阻预警区' },
    { num: 3, label: '3号 浅米白', swatch: '#efe2ba', group: '1–3号 胆汁排泄受阻预警区' },
    { num: 4, label: '4号 淡黄', swatch: '#f2d68a', group: '4–7号 有胆汁排泄区' },
    { num: 5, label: '5号 亮黄', swatch: '#edc24d', group: '4–7号 有胆汁排泄区' },
    { num: 6, label: '6号 金黄', swatch: '#d99e26', group: '4–7号 有胆汁排泄区' },
    { num: 7, label: '7号 黄绿', swatch: '#7c8f32', group: '4–7号 有胆汁排泄区' }
  ]

  var METRIC_GROUPS = [
    { key: 'stool_color_card', title: '1. 婴儿大便比色卡与胆汁排泄观察' },
    { key: 'kasai_jaundice_clearance', title: '2. Kasai 术后退黄核心生化（TBIL/DBIL/sBA）' },
    { key: 'cholangitis_redflag', title: '3. 术后胆管炎红旗与发热炎症监测' },
    { key: 'liver_enzymes_function', title: '4. 肝细胞损伤与合成功能（ALT/AST/ALB）' },
    { key: 'portal_htn_spleen', title: '5. 门脉高压、脾亢与静脉曲张筛查' },
    { key: 'peld_coagulation', title: '6. PELD 要素与凝血/维生素 K 监测' },
    { key: 'fat_soluble_vitamins', title: '7. 脂溶性维生素 A/D/E 营养水平' },
    { key: 'mct_growth_zscore', title: '8. MCT 强化营养与生长发育 Z-score' },
    { key: 'post_kasai_med_adherence', title: '9. 术后预防用药与高热卡喂养执行' }
  ]

  var METRIC_DEFS = [
    /* 组 1：婴儿大便比色卡与胆汁排泄观察 */
    {
      key: 'INFANT_STOOL_CARD_GRADE',
      title: '婴儿大便比色卡色号（1–7 号）',
      shortTitle: '大便比色卡色号',
      category: 'stool_color_card',
      unit: '号',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#b7791f',
      ctcaeTerm: 'Stool Color Card',
      note: '离散散点（1–7 号）：1=陶土白 · 2=灰白 · 3=浅米白（1–3号为预警区） · 4=淡黄 · 5=亮黄 · 6=金黄 · 7=黄绿（4–7号为黄色胆汁便区）。'
    },
    {
      key: 'DAILY_STOOL_COUNT',
      title: '每日排便次数（家长尿布观察）',
      shortTitle: '每日排便次数',
      category: 'stool_color_card',
      unit: '次/天',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#975a16',
      ctcaeTerm: null,
      note: '家长记录 24 小时更换有便迹尿布/排便的次数，结合便色与性状观察。'
    },
    {
      key: 'YELLOW_STOOL_RATIO',
      title: '当周 4–7 号黄色便占比',
      shortTitle: '黄色便占比',
      category: 'stool_color_card',
      unit: '%',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#d69e2e',
      ctcaeTerm: null,
      note: '当周全部排便记录中比对为 4–7 号黄色胆汁便的比例（%）。'
    },

    /* 组 2：Kasai 术后退黄核心生化（TBIL/DBIL/sBA） */
    {
      key: 'TBIL',
      title: '血清总胆红素（TBIL）',
      shortTitle: '总胆红素TBIL',
      category: 'kasai_jaundice_clearance',
      unit: 'μmol/L',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#b45309',
      ctcaeTerm: 'Blood bilirubin',
      note: '来自生化报告的血清总胆红素（常规参考区间 3.4–20.5 μmol/L），追踪 Kasai 术后退黄曲线与 PELD 客观要素。'
    },
    {
      key: 'DBIL',
      title: '血清直接（结合）胆红素（DBIL）',
      shortTitle: '直接胆红素DBIL',
      category: 'kasai_jaundice_clearance',
      unit: 'μmol/L',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#c05621',
      ctcaeTerm: 'Direct bilirubin',
      note: '直接胆红素（常规参考区间 0–6.8 μmol/L），反映梗阻性胆汁淤积排出动态。'
    },
    {
      key: 'SBA',
      title: '血清总胆汁酸（sBA / TBA）',
      shortTitle: '总胆汁酸sBA',
      category: 'kasai_jaundice_clearance',
      unit: 'μmol/L',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#1e5a8a',
      ctcaeTerm: 'Serum bile acids',
      note: '血清总胆汁酸（常规参考区间 0–10 μmol/L）；与比色卡表达面并列呈现，不写因果。'
    },
    {
      key: 'GGT',
      title: 'γ-谷氨酰转肽酶（GGT）',
      shortTitle: 'GGT谷氨酰酶',
      category: 'kasai_jaundice_clearance',
      unit: 'U/L',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#2b6cb0',
      ctcaeTerm: 'GGT',
      note: '常规参考区间 10–60 U/L；BA 婴儿期多显著升高，按同一检验机构报告原文纵向记录。'
    },

    /* 组 3：术后胆管炎红旗与发热炎症监测 */
    {
      key: 'CHOLANGITIS_FLARE_GRADE',
      title: '术后胆管炎红旗观察分级（0–3 级）',
      shortTitle: '胆管炎红旗分级',
      category: 'cholangitis_redflag',
      unit: '级',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#c53030',
      ctcaeTerm: 'Cholangitis Observation',
      note: '离散散点（0–3 级）：0=体温正常且便色稳定4–7号 · 1=低热(<38.0℃)或便色较前变浅1档 · 2=发热(≥38.0℃)伴便色变浅或胆红素回升 · 3=高热寒战伴1–3号陶土便（急诊住院红旗）。'
    },
    {
      key: 'BODY_TEMP_MAX',
      title: '每日/发作期最高体温（家长测量）',
      shortTitle: '最高体温',
      category: 'cholangitis_redflag',
      unit: '℃',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#e53e3e',
      ctcaeTerm: 'Fever',
      note: '家长记录的腋温/耳温最高值；术后出现 ≥38.0℃ 伴便色变浅需按出院红旗清单及时急诊评估。'
    },
    {
      key: 'CRP_LEVEL',
      title: 'C 反应蛋白（CRP）',
      shortTitle: '炎症CRP',
      category: 'cholangitis_redflag',
      unit: 'mg/L',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#9b2c2c',
      ctcaeTerm: 'CRP',
      note: '常规参考区间 0–8 mg/L；胆管炎急诊或门诊复查时与血常规同步抄录。'
    },

    /* 组 4：肝细胞损伤与合成功能（ALT/AST/ALB） */
    {
      key: 'ALT',
      title: '丙氨酸氨基转移酶（ALT）',
      shortTitle: '谷丙ALT',
      category: 'liver_enzymes_function',
      unit: 'U/L',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#22664e',
      ctcaeTerm: 'ALT',
      note: '常规参考区间 5–40 U/L；随访肝细胞炎症与胆管炎恢复情况。'
    },
    {
      key: 'AST',
      title: '天冬氨酸氨基转移酶（AST）',
      shortTitle: '谷草AST',
      category: 'liver_enzymes_function',
      unit: 'U/L',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#2f855a',
      ctcaeTerm: 'AST',
      note: '常规参考区间 8–40 U/L；与 ALT、白蛋白同步抄录自生化单。'
    },
    {
      key: 'ALBUMIN',
      title: '血清白蛋白（ALB）',
      shortTitle: '白蛋白ALB',
      category: 'liver_enzymes_function',
      unit: 'g/L',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#0f766e',
      ctcaeTerm: 'Hypoalbuminemia',
      note: '常规参考区间 35–50 g/L；反映肝脏合成功能与营养储备，亦为 PELD 客观要素之一。'
    },

    /* 组 5：门脉高压、脾亢与静脉曲张筛查 */
    {
      key: 'PORTAL_VARICES_RISK_GRADE',
      title: '门脉高压与静脉曲张筛查分级（0–3 级）',
      shortTitle: '门脉静脉曲张分级',
      category: 'portal_htn_spleen',
      unit: '级',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#6b4c9a',
      ctcaeTerm: 'Portal Hypertension Surveillance',
      note: '离散散点（0–3 级）：0=脾脏不大且PLT正常 · 1=超声轻度脾大伴PLT轻度下降 · 2=中度脾亢(PLT<150)或胃镜见轻中度食管静脉曲张 · 3=重度食管胃底静脉曲张或既往曲张出血史。'
    },
    {
      key: 'PLATELET_COUNT',
      title: '血小板计数（PLT）',
      shortTitle: '血小板PLT',
      category: 'portal_htn_spleen',
      unit: '×10⁹/L',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#805ad5',
      ctcaeTerm: 'Platelet count',
      note: '常规参考区间 150–400 ×10⁹/L；长期自体肝随访中观察脾功能亢进趋势的重要客观指标。'
    },
    {
      key: 'SPLEEN_BELOW_RIB_CM',
      title: '脾脏肋下距离（超声/门诊查体）',
      shortTitle: '脾肋下距离',
      category: 'portal_htn_spleen',
      unit: 'cm',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#553c9a',
      ctcaeTerm: null,
      note: '左肋下触及或超声测得脾脏肋下延伸距离（0 表示肋下未及）。'
    },
    {
      key: 'PORTAL_VEIN_VEL',
      title: '门静脉主干血流速度（多普勒超声）',
      shortTitle: '门静脉流速',
      category: 'portal_htn_spleen',
      unit: 'cm/s',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#4c51bf',
      ctcaeTerm: null,
      note: '腹部彩色多普勒超声测得门静脉血流速度，照录超声报告原文数值。'
    },

    /* 组 6：PELD 要素与凝血/维生素 K 监测 */
    {
      key: 'INR_COAG',
      title: '凝血酶原国际标准化比值（INR）',
      shortTitle: '凝血INR',
      category: 'peld_coagulation',
      unit: '比值',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#b83280',
      ctcaeTerm: 'INR',
      note: '常规参考区间 0.85–1.15；监测维生素 K 依赖凝血功能及 PELD 客观要素。'
    },
    {
      key: 'PELD_RAW_RECORD',
      title: '病历抄录 PELD 分值（仅照录医生记录）',
      shortTitle: 'PELD病历抄录',
      category: 'peld_coagulation',
      unit: '分',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#97266d',
      ctcaeTerm: null,
      note: '仅抄录儿童肝病/移植评估门诊病历中医生记录的 PELD 分值，本工作台不自算评分、不作移植指征判断。'
    },

    /* 组 7：脂溶性维生素 A/D/E 营养水平 */
    {
      key: 'VITAMIN_25OHD',
      title: '血清 25-羟基维生素 D [25(OH)D]',
      shortTitle: '25(OH)维生素D',
      category: 'fat_soluble_vitamins',
      unit: 'ng/mL',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#2c7a7b',
      ctcaeTerm: null,
      note: '儿童充足参考区间通常 30–100 ng/mL；随访钙磷代谢与骨骼矿化。'
    },
    {
      key: 'VITAMIN_A_LEVEL',
      title: '血清维生素 A（视黄醇）',
      shortTitle: '维生素A',
      category: 'fat_soluble_vitamins',
      unit: 'μmol/L',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#319795',
      ctcaeTerm: null,
      note: '儿童常规参考区间约 0.70–1.75 μmol/L；照录营养专科化验单。'
    },
    {
      key: 'VITAMIN_E_LEVEL',
      title: '血清维生素 E（α-生育酚）',
      shortTitle: '维生素E',
      category: 'fat_soluble_vitamins',
      unit: 'mg/L',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#285e61',
      ctcaeTerm: null,
      note: '儿童常规参考区间约 5.0–15.0 mg/L；按处方补充脂溶性维生素时定期复查。'
    },

    /* 组 8：MCT 强化营养与生长发育 Z-score */
    {
      key: 'WEIGHT_KG',
      title: '体重（W）',
      shortTitle: '体重',
      category: 'mct_growth_zscore',
      unit: 'kg',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2b6cb0',
      ctcaeTerm: null,
      note: '记录净重（kg）及测量工具（门诊婴儿秤 / 家里婴儿秤 / 站秤）。'
    },
    {
      key: 'HEIGHT_CM',
      title: '身长／身高（区分卧位身长与站位身高可比组）',
      shortTitle: '身长/身高',
      category: 'mct_growth_zscore',
      unit: 'cm',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#1e5a8a',
      ctcaeTerm: null,
      note: '2 岁前卧位身长与 2 岁后站位身高拆为独立可比组，不同测量方式不直接比较差值。'
    },
    {
      key: 'WAZ_ZSCORE',
      title: '年龄别体重 Z-score（WAZ）',
      shortTitle: '体重Z-score',
      category: 'mct_growth_zscore',
      unit: 'SD',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#3182ce',
      ctcaeTerm: null,
      note: '对照 WHO / 中国儿童生长标准的年龄别体重标准差评分（SD）。'
    },
    {
      key: 'HAZ_ZSCORE',
      title: '年龄别身长/身高 Z-score（HAZ）',
      shortTitle: '身高Z-score',
      category: 'mct_growth_zscore',
      unit: 'SD',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2c5282',
      ctcaeTerm: null,
      note: '对照 WHO / 中国儿童生长标准的年龄别身长/身高标准差评分（SD）。'
    },

    /* 组 9：术后预防用药与高热卡喂养执行 */
    {
      key: 'DAILY_CALORIE_KCAL_KG',
      title: '每日 MCT 强化喂养热卡密度',
      shortTitle: '喂养热卡',
      category: 'post_kasai_med_adherence',
      unit: 'kcal/kg/d',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#dd6b20',
      ctcaeTerm: null,
      note: '家长记录高 MCT 特殊配方奶、营养粉加餐或普通饮食折算的每日热卡供给估计。'
    },
    {
      key: 'MED_ADHERENCE_PCT',
      title: '术后处方药（激素/抗生素/UDCA/维生素）执行率',
      shortTitle: '处方执行率',
      category: 'post_kasai_med_adherence',
      unit: '%',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#38a169',
      ctcaeTerm: null,
      note: '家长按处方频次代记周期内实际完成给药的比例（%），仅作家庭漏服核对。'
    }
  ]

  var TRIAL_SAMPLES = [
    {
      nctId: 'NCT04770922',
      title: '中国多中心先天性胆道闭锁（BA）Kasai 术后胆管炎预防、激素减量与婴儿大便比色卡筛查随访队列',
      conditions: ['Biliary Atresia', 'Post-Kasai Cholangitis', 'Infant Stool Color Card'],
      interventions: ['Standard Post-Kasai Prophylaxis and Stool Color Card Follow-up'],
      studyType: 'OBSERVATIONAL',
      phases: ['PROSPECTIVE'],
      overallStatus: 'RECRUITING（登记状态，未核实）',
      hasChinaSite: true,
      healthyVolunteers: false,
      isBiliaryAtresiaSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT04770922'
    },
    {
      nctId: 'NCT05182491',
      title: '中国胆道闭锁（BA）Kasai 术后长期随访患儿门脉高压、食管静脉曲张与 MCT 营养支持真实世界研究',
      conditions: ['Biliary Atresia', 'Portal Hypertension', 'MCT Nutritional Support'],
      interventions: ['Endoscopy / Ultrasound Surveillance + MCT Fortified Nutrition'],
      studyType: 'OBSERVATIONAL',
      phases: ['PROSPECTIVE'],
      overallStatus: 'RECRUITING（登记状态，未核实）',
      hasChinaSite: true,
      healthyVolunteers: false,
      isBiliaryAtresiaSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT05182491'
    },
    {
      nctId: 'NCT04524390',
      title: '氯马昔巴特（Maralixibat）用于 Kasai 术后胆道闭锁（BA）患儿退黄与预防胆管炎/移植的 II 期研究（EMBARK）',
      conditions: ['Biliary Atresia', 'Post-Kasai Cholestasis'],
      interventions: ['Maralixibat Oral Solution', 'Placebo'],
      studyType: 'INTERVENTIONAL',
      phases: ['PHASE2'],
      overallStatus: 'COMPLETED（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isBiliaryAtresiaSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT04524390'
    },
    {
      nctId: 'NCT04336722',
      title: '奥德昔巴特（Odevixibat）用于 Kasai 术后胆道闭锁（BA）患儿自体肝生存的 III 期研究（BOLD）',
      conditions: ['Biliary Atresia', 'Kasai Hepatoportoenterostomy', 'Native Liver Survival'],
      interventions: ['Odevixibat 120 mcg/kg/day', 'Placebo'],
      studyType: 'INTERVENTIONAL',
      phases: ['PHASE3'],
      overallStatus: 'ACTIVE_NOT_RECRUITING（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isBiliaryAtresiaSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT04336722'
    },
    {
      nctId: 'NCT00061828',
      title: 'Kasai 术后高剂量糖皮质激素对比安慰剂促进胆道闭锁（BA）退黄的多中心随机双盲试验（START）',
      conditions: ['Biliary Atresia', 'Post-Kasai Corticosteroids', 'Jaundice Clearance'],
      interventions: ['Methylprednisolone / Prednisolone Taper', 'Placebo'],
      studyType: 'INTERVENTIONAL',
      phases: ['PHASE3'],
      overallStatus: 'COMPLETED（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isBiliaryAtresiaSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT00061828'
    },
    {
      nctId: 'NCT02939417',
      title: '胆道闭锁及其婴儿胆汁淤积症研究联盟（ChiLDReN BASIC）多中心自然史登记研究',
      conditions: ['Biliary Atresia', 'Portal Hypertension', 'Pediatric Growth and Nutrition'],
      interventions: ['Observational Natural History and Biospecimen Registry'],
      studyType: 'OBSERVATIONAL',
      phases: ['REGISTRY'],
      overallStatus: 'RECRUITING（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isBiliaryAtresiaSpecific: true,
      sourceUrl: 'https://clinicaltrials.gov/study/NCT02939417'
    }
  ]

  var PROFILES = [
    {
      id: 'profile-a',
      name: '张小宝',
      ageYears: 0.38,
      isDemo: true,
      tag: '男 · 4 个月 15 天 · 生后第 52 天行 Kasai 手术（术后第 83 天）· 张妈妈代记',
      headline: '张小宝（化名）生后第 52 天完成 Kasai 肝门空肠吻合术，当前为术后第 83 天退黄冲刺期。大便比色卡由术前 1–2 号（陶土白/灰白）转术后 5–6 号（亮黄/金黄），术后第 36 天曾出现 1 次发热 38.4℃ 伴便色短暂跌回 3 号的胆管炎发作，住院抗感染后平稳；TBIL 已由 198.4 降至 28.5 μmol/L。',
      anchorDate: '2026-09-06',
      anchorLabel: 'Kasai 葛西手术随访起点',
      actionPlan: '【出院医嘱与急诊红旗原话抄录】1. 若体温 ≥ 38.0℃ 伴寒战、烦躁哭闹，或大便颜色由 4–7 号突然变浅至 1–3 号（陶土白/灰白/浅米白），或皮肤巩膜黄疸明显加深、呕吐拒奶，请携带出院小结与最近化验单立即前往小儿外科/儿童急诊评估（警惕术后胆管炎）；2. 激素已按医嘱完成阶梯减量，熊去氧胆酸、预防抗生素及脂溶性维生素 A/D/E/K 一切剂量与停药时间以主诊医生处方为准。',
      dashKeys: ['INFANT_STOOL_CARD_GRADE', 'TBIL', 'CHOLANGITIS_FLARE_GRADE', 'PORTAL_VARICES_RISK_GRADE'],
      kasaiRecord: {
        bornDate: '2026-07-16',
        dxDate: '2026-09-03',
        kasaiDate: '2026-09-06',
        kasaiAgeDays: 52,
        cholangiographyVerbatim: '术中胆道造影原文摘录：肝外胆管呈纤维条索样闭锁，未见明显胆总管及肝总管通畅显影；行 Kasai 肝门空肠 Roux-en-Y 吻合术（手术日龄 52 天）。',
        biliaryDrainageNote: '术后第 6 天起排出淡黄色稀便（比色卡 4 号），术后 2 周转亮黄 5 号，术后第 36 天胆管炎发热期间短暂退回 3 号，抗感染恢复后稳定于 5–6 号。',
        postKasaiMilestoneNote: '术后 3 个月小儿外科 + 营养联合复查安排于 2026-12-06；继续每周拍照留档大便比色卡 1–7 号对照。',
        caregiverProxyText: '张妈妈为主要代记者（每日记录尿布便色、体温与喂养克数），张爸爸协助拍照归档化验单与出院小结。',
        reportOrg: '演示儿童医学中心（小儿外科）',
        reportRef: 'HPE-2026-0906（化名脱敏）'
      },
      stoolColorLogs: [
        { observedOn: '2026-09-02', stoolCardNum: 1, dailyStoolCount: 2.0, yellowStoolRatio: 0, photoState: '有（本机相册已留档）', observerRole: '张妈妈', tbilPairedVal: 198.4, stoolNote: 'Kasai术前：陶土白，像白粉笔样无胆汁色' },
        { observedOn: '2026-09-20', stoolCardNum: 4, dailyStoolCount: 4.5, yellowStoolRatio: 78, photoState: '有（本机相册已留档）', observerRole: '张妈妈', tbilPairedVal: 142.0, stoolNote: '术后2周：排出淡黄色软便，尿色较术前变浅' },
        { observedOn: '2026-10-12', stoolCardNum: 3, dailyStoolCount: 3.0, yellowStoolRatio: 40, photoState: '有（本机相册已留档）', observerRole: '张妈妈', tbilPairedVal: 108.6, stoolNote: '术后第36天发热当晚便色变浅回3号浅米白，立即急诊住院' },
        { observedOn: '2026-10-28', stoolCardNum: 5, dailyStoolCount: 3.5, yellowStoolRatio: 92, photoState: '有（本机相册已留档）', observerRole: '张爸爸', tbilPairedVal: 54.2, stoolNote: '抗感染出院后：恢复亮黄色成形软便' },
        { observedOn: '2026-11-26', stoolCardNum: 6, dailyStoolCount: 3.0, yellowStoolRatio: 100, photoState: '有（本机相册已留档）', observerRole: '张妈妈', tbilPairedVal: 28.5, stoolNote: '近期金黄色胆汁便稳定，日常每日2–3次' }
      ],
      cholangitisEpisodes: [
        {
          episodeOn: '2026-10-12',
          dischargeOn: '2026-10-22',
          peakTempC: 38.4,
          stoolCardNum: 3,
          cholangitisFlareLevel: 2,
          crpMgL: 42.6,
          tbilPairedVal: 108.6,
          redflagNote: '术后第 36 天晚间出现发热 38.4℃、吃奶稍减少，尿布便色由 5 号跌回 3 号（浅米白），家长对照红旗清单立即赴急诊。',
          dischargeSummaryRaw: '出院小结原文摘录：急性胆管炎住院 10 天，予静脉抗感染及护肝利胆支持后体温平稳，出院时便色恢复 5 号，嘱出院后继续口服预防抗生素并按期复查生化。',
          org: '演示儿童医学中心小儿外科病房',
          note: '首例术后胆管炎事件已完整归档'
        }
      ],
      treatments: [
        {
          courseKind: 'steroid_taper',
          title: '术后激素阶梯方案（已按医嘱完成）',
          regimenText: '照出院医嘱抄录：Kasai 术后第 5 天起按小儿外科方案口服糖皮质激素并逐周阶梯减量（以处方为准）。',
          startDate: '2026-09-11',
          endDate: '2026-10-18',
          adherencePct: 98,
          dailyCalorieKcalKg: null,
          statusText: '已按医嘱完成',
          org: '演示儿童医学中心小儿外科'
        },
        {
          courseKind: 'antibiotic_prophylaxis',
          title: '术后预防抗生素（照处方抄录）',
          regimenText: '照处方抄录：按小儿外科随访医嘱每日规律口服预防性抗生素，防止上行性胆管炎（以处方为准）。',
          startDate: '2026-09-18',
          endDate: null,
          adherencePct: 96,
          dailyCalorieKcalKg: null,
          statusText: '在用中'
        },
        {
          courseKind: 'udca_choleretic',
          title: '熊去氧胆酸 + 脂溶性维生素 A/D/E/K',
          regimenText: '照处方抄录：每日口服熊去氧胆酸片分次喂服 + 脂溶性维生素 A/D/E/K 滴剂（具体剂量以处方为准）。',
          startDate: '2026-09-15',
          endDate: null,
          adherencePct: 97,
          dailyCalorieKcalKg: null,
          statusText: '在用中'
        },
        {
          courseKind: 'mct_high_calorie',
          title: '高 MCT 特殊配方奶热量强化喂养',
          regimenText: '营养门诊医嘱原文：使用含高比例中链甘油三酯（MCT）特殊婴儿配方奶强化热卡至 125 kcal/kg/d，少量多餐。',
          startDate: '2026-09-16',
          endDate: null,
          adherencePct: 95,
          dailyCalorieKcalKg: 125,
          statusText: '在用中'
        }
      ],
      portalHypertensionScreens: [
        {
          screenedOn: '2026-11-24',
          trackKind: 'ultrasound',
          spleenBelowRibCm: 0.0,
          portalVeinVelCms: 22.4,
          pltCount: 295,
          varicesScreenLevel: 0,
          ultrasoundEchoNote: '腹部超声原文：肝门部吻合口局部回声略增强，未见明显肝内胆管扩张；脾脏大小形态正常，肋下未探及肿大（0 cm）；门静脉主干内径正常，血流速度 22.4 cm/s，腹腔无积液。',
          endoscopyVerbatimNote: '暂未需行胃镜检查。',
          dietPrecautionNote: '目前纯奶液强化喂养为主，日常注意观察腹围变化。',
          nextDueNote: '术后 6 个月复查腹部超声与血小板计数',
          org: '演示儿童医学中心超声科'
        }
      ],
      peldTransplantChecklists: [
        { entryKind: 'peld_snapshot', itemName: '2026-11-24 PELD 客观要素快照（病历抄录 -2 分）', materialStatus: '已有', storageWhere: '小儿外科门诊病历', tbilVal: 28.5, inrVal: 1.02, albVal: 40.2, peldRawRecord: -2, loggedOn: '2026-11-24', note: '仅照抄病历中医生记录的 PELD -2 分，本台不作移植指征判断' },
        { entryKind: 'transplant_material', itemName: '1. Kasai 手术记录与出院小结原件', materialStatus: '已有', storageWhere: '家里蓝色文件夹 + 手机扫描件', loggedOn: '2026-09-18', note: '含术中胆道造影原文' },
        { entryKind: 'transplant_material', itemName: '2. 历次退黄生化与血常规汇总', materialStatus: '已有', storageWhere: '本台化验台账 + 纸质报告夹', loggedOn: '2026-11-24', note: '共 4 次完整生化报告' },
        { entryKind: 'transplant_material', itemName: '3. 10 月胆管炎住院出院小结', materialStatus: '已有', storageWhere: '家里蓝色文件夹', loggedOn: '2026-10-22', note: '已归档' },
        { entryKind: 'transplant_material', itemName: '4. 患儿血型卡与直系亲属信息备注', materialStatus: '待补', storageWhere: '待下次抽血核对补齐', loggedOn: '2026-11-24', note: '备忘归集用，不代表需要手术' },
        { entryKind: 'transplant_material', itemName: '5. 预防接种证原件扫描件', materialStatus: '待补', storageWhere: '社区接种门诊', loggedOn: '2026-11-24', note: '复诊前拍照留底' }
      ],
      growthNutritionLogs: [
        {
          measuredOn: '2026-09-04',
          heightMode: '卧位身长（2岁前独立可比组）',
          heightCm: 56.5,
          weightKg: 4.78,
          hazZscore: -1.35,
          wazZscore: -1.42,
          dailyCalorieKcalKg: 102,
          vit25ohdNgMl: 18.4,
          vitAUmolL: 0.62,
          vitEMgL: 4.8,
          mctFeedingNote: '术前普通配方+母乳，进食易疲劳，每日约 102 kcal/kg/d。',
          vitaminAdekNote: '术前 25(OH)D 18.4 ng/mL、VitA 0.62 μmol/L 偏低，术后启动滴剂补充。',
          org: '演示儿童医学中心营养科'
        },
        {
          measuredOn: '2026-10-25',
          heightMode: '卧位身长（2岁前独立可比组）',
          heightCm: 60.4,
          weightKg: 5.72,
          hazZscore: -1.12,
          wazZscore: -1.08,
          dailyCalorieKcalKg: 120,
          vit25ohdNgMl: 28.6,
          vitAUmolL: 0.85,
          vitEMgL: 7.4,
          mctFeedingNote: '换用高 MCT 强化配方奶后耐受平稳，每日 7 餐共约 120 kcal/kg/d。',
          vitaminAdekNote: '按处方口服 A/D/E/K，无呕吐腹泻。',
          org: '演示儿童医学中心营养科'
        },
        {
          measuredOn: '2026-11-24',
          heightMode: '卧位身长（2岁前独立可比组）',
          heightCm: 63.2,
          weightKg: 6.45,
          hazZscore: -0.90,
          wazZscore: -0.80,
          dailyCalorieKcalKg: 125,
          vit25ohdNgMl: 34.8,
          vitAUmolL: 1.04,
          vitEMgL: 9.2,
          mctFeedingNote: '高 MCT 特殊配方奶稳定供给 125 kcal/kg/d，身长与体重 Z-score 稳步回升。',
          vitaminAdekNote: '25(OH)D 34.8 ng/mL、VitA 1.04 μmol/L、VitE 9.2 mg/L 均进入参考区间。',
          org: '演示儿童医学中心营养科'
        }
      ],
      labs: [
        /* INFANT_STOOL_CARD_GRADE (dots) */
        { metricKey: 'INFANT_STOOL_CARD_GRADE', date: '2026-09-02', carePhase: 'Kasai术前基线', value: 1, unit: '号', method: '家长对照1–7号比色卡', org: '张妈妈代记', note: '陶土白便' },
        { metricKey: 'INFANT_STOOL_CARD_GRADE', date: '2026-09-20', carePhase: '术后2周', value: 4, unit: '号', method: '家长对照1–7号比色卡', org: '张妈妈代记', note: '淡黄色胆汁便' },
        { metricKey: 'INFANT_STOOL_CARD_GRADE', date: '2026-10-12', carePhase: '胆管炎发作', value: 3, unit: '号', method: '家长对照1–7号比色卡', org: '张妈妈代记', note: '发热当晚便色变浅回3号' },
        { metricKey: 'INFANT_STOOL_CARD_GRADE', date: '2026-10-28', carePhase: '抗感染出院', value: 5, unit: '号', method: '家长对照1–7号比色卡', org: '张爸爸代记', note: '亮黄色' },
        { metricKey: 'INFANT_STOOL_CARD_GRADE', date: '2026-11-26', carePhase: '术后81天', value: 6, unit: '号', method: '家长对照1–7号比色卡', org: '张妈妈代记', note: '金黄色便稳定' },
        /* DAILY_STOOL_COUNT & YELLOW_STOOL_RATIO */
        { metricKey: 'DAILY_STOOL_COUNT', date: '2026-09-02', carePhase: 'Kasai术前基线', value: 2.0, unit: '次/天', method: '尿布记录', org: '张妈妈代记' },
        { metricKey: 'DAILY_STOOL_COUNT', date: '2026-10-12', carePhase: '胆管炎发作', value: 3.0, unit: '次/天', method: '尿布记录', org: '张妈妈代记' },
        { metricKey: 'DAILY_STOOL_COUNT', date: '2026-11-26', carePhase: '术后81天', value: 3.0, unit: '次/天', method: '尿布记录', org: '张妈妈代记' },
        { metricKey: 'YELLOW_STOOL_RATIO', date: '2026-09-02', carePhase: 'Kasai术前基线', value: 0, unit: '%', method: '周统计', org: '张妈妈代记' },
        { metricKey: 'YELLOW_STOOL_RATIO', date: '2026-09-20', carePhase: '术后2周', value: 78, unit: '%', method: '周统计', org: '张妈妈代记' },
        { metricKey: 'YELLOW_STOOL_RATIO', date: '2026-10-12', carePhase: '胆管炎发作', value: 40, unit: '%', method: '周统计', org: '张妈妈代记' },
        { metricKey: 'YELLOW_STOOL_RATIO', date: '2026-11-26', carePhase: '术后81天', value: 100, unit: '%', method: '周统计', org: '张妈妈代记' },
        /* TBIL / DBIL / SBA / GGT */
        { metricKey: 'TBIL', date: '2026-09-02', carePhase: 'Kasai术前基线', value: 198.4, unit: 'μmol/L', method: '生化酶法', org: '演示儿童医学中心' },
        { metricKey: 'TBIL', date: '2026-10-12', carePhase: '术后第1个月/胆管炎', value: 108.6, unit: 'μmol/L', method: '生化酶法', org: '演示儿童医学中心' },
        { metricKey: 'TBIL', date: '2026-10-28', carePhase: '术后第2个月', value: 54.2, unit: 'μmol/L', method: '生化酶法', org: '演示儿童医学中心' },
        { metricKey: 'TBIL', date: '2026-11-24', carePhase: '术后80天随访', value: 28.5, unit: 'μmol/L', method: '生化酶法', org: '演示儿童医学中心' },
        { metricKey: 'DBIL', date: '2026-09-02', carePhase: 'Kasai术前基线', value: 146.2, unit: 'μmol/L', method: '生化酶法', org: '演示儿童医学中心' },
        { metricKey: 'DBIL', date: '2026-10-12', carePhase: '术后第1个月/胆管炎', value: 76.4, unit: 'μmol/L', method: '生化酶法', org: '演示儿童医学中心' },
        { metricKey: 'DBIL', date: '2026-10-28', carePhase: '术后第2个月', value: 34.8, unit: 'μmol/L', method: '生化酶法', org: '演示儿童医学中心' },
        { metricKey: 'DBIL', date: '2026-11-24', carePhase: '术后80天随访', value: 16.2, unit: 'μmol/L', method: '生化酶法', org: '演示儿童医学中心' },
        { metricKey: 'SBA', date: '2026-09-02', carePhase: 'Kasai术前基线', value: 152.0, unit: 'μmol/L', method: '酶循环法', org: '演示儿童医学中心' },
        { metricKey: 'SBA', date: '2026-10-28', carePhase: '术后第2个月', value: 68.5, unit: 'μmol/L', method: '酶循环法', org: '演示儿童医学中心' },
        { metricKey: 'SBA', date: '2026-11-24', carePhase: '术后80天随访', value: 38.4, unit: 'μmol/L', method: '酶循环法', org: '演示儿童医学中心' },
        { metricKey: 'GGT', date: '2026-09-02', carePhase: 'Kasai术前基线', value: 648, unit: 'U/L', method: '生化酶法', org: '演示儿童医学中心' },
        { metricKey: 'GGT', date: '2026-10-28', carePhase: '术后第2个月', value: 412, unit: 'U/L', method: '生化酶法', org: '演示儿童医学中心' },
        { metricKey: 'GGT', date: '2026-11-24', carePhase: '术后80天随访', value: 312, unit: 'U/L', method: '生化酶法', org: '演示儿童医学中心' },
        /* CHOLANGITIS_FLARE_GRADE (dots), BODY_TEMP_MAX, CRP_LEVEL */
        { metricKey: 'CHOLANGITIS_FLARE_GRADE', date: '2026-09-20', carePhase: '术后2周', value: 0, unit: '级', method: '红旗观察', org: '张妈妈代记' },
        { metricKey: 'CHOLANGITIS_FLARE_GRADE', date: '2026-10-12', carePhase: '胆管炎发作', value: 2, unit: '级', method: '红旗观察', org: '张妈妈代记', note: '发热38.4℃伴便色回3号' },
        { metricKey: 'CHOLANGITIS_FLARE_GRADE', date: '2026-10-28', carePhase: '出院复查', value: 0, unit: '级', method: '红旗观察', org: '张妈妈代记' },
        { metricKey: 'CHOLANGITIS_FLARE_GRADE', date: '2026-11-24', carePhase: '术后80天', value: 0, unit: '级', method: '红旗观察', org: '张妈妈代记' },
        { metricKey: 'BODY_TEMP_MAX', date: '2026-09-20', carePhase: '术后2周', value: 36.8, unit: '℃', method: '电子体温计', org: '张妈妈代记' },
        { metricKey: 'BODY_TEMP_MAX', date: '2026-10-12', carePhase: '胆管炎发作', value: 38.4, unit: '℃', method: '电子体温计', org: '张妈妈代记' },
        { metricKey: 'BODY_TEMP_MAX', date: '2026-11-24', carePhase: '术后80天', value: 36.6, unit: '℃', method: '电子体温计', org: '张妈妈代记' },
        { metricKey: 'CRP_LEVEL', date: '2026-10-12', carePhase: '胆管炎急诊', value: 42.6, unit: 'mg/L', method: '免疫比浊法', org: '演示儿童医学中心' },
        { metricKey: 'CRP_LEVEL', date: '2026-10-22', carePhase: '出院复查', value: 4.2, unit: 'mg/L', method: '免疫比浊法', org: '演示儿童医学中心' },
        { metricKey: 'CRP_LEVEL', date: '2026-11-24', carePhase: '术后80天', value: 1.8, unit: 'mg/L', method: '免疫比浊法', org: '演示儿童医学中心' },
        /* ALT / AST / ALBUMIN */
        { metricKey: 'ALT', date: '2026-09-02', carePhase: 'Kasai术前基线', value: 118, unit: 'U/L', method: '生化', org: '演示儿童医学中心' },
        { metricKey: 'ALT', date: '2026-10-28', carePhase: '术后第2个月', value: 76, unit: 'U/L', method: '生化', org: '演示儿童医学中心' },
        { metricKey: 'ALT', date: '2026-11-24', carePhase: '术后80天', value: 52, unit: 'U/L', method: '生化', org: '演示儿童医学中心' },
        { metricKey: 'AST', date: '2026-09-02', carePhase: 'Kasai术前基线', value: 146, unit: 'U/L', method: '生化', org: '演示儿童医学中心' },
        { metricKey: 'AST', date: '2026-10-28', carePhase: '术后第2个月', value: 88, unit: 'U/L', method: '生化', org: '演示儿童医学中心' },
        { metricKey: 'AST', date: '2026-11-24', carePhase: '术后80天', value: 64, unit: 'U/L', method: '生化', org: '演示儿童医学中心' },
        { metricKey: 'ALBUMIN', date: '2026-09-02', carePhase: 'Kasai术前基线', value: 36.2, unit: 'g/L', method: '生化', org: '演示儿童医学中心' },
        { metricKey: 'ALBUMIN', date: '2026-11-24', carePhase: '术后80天', value: 40.2, unit: 'g/L', method: '生化', org: '演示儿童医学中心' },
        /* PORTAL_VARICES_RISK_GRADE (dots), PLT, SPLEEN, PORTAL_VEIN_VEL */
        { metricKey: 'PORTAL_VARICES_RISK_GRADE', date: '2026-09-02', carePhase: 'Kasai术前基线', value: 0, unit: '级', method: '超声+PLT', org: '演示儿童医学中心' },
        { metricKey: 'PORTAL_VARICES_RISK_GRADE', date: '2026-11-24', carePhase: '术后80天', value: 0, unit: '级', method: '超声+PLT', org: '演示儿童医学中心' },
        { metricKey: 'PLATELET_COUNT', date: '2026-09-02', carePhase: 'Kasai术前基线', value: 312, unit: '×10⁹/L', method: '血常规', org: '演示儿童医学中心' },
        { metricKey: 'PLATELET_COUNT', date: '2026-11-24', carePhase: '术后80天', value: 295, unit: '×10⁹/L', method: '血常规', org: '演示儿童医学中心' },
        { metricKey: 'SPLEEN_BELOW_RIB_CM', date: '2026-11-24', carePhase: '术后80天', value: 0.0, unit: 'cm', method: '腹部超声', org: '演示儿童医学中心' },
        { metricKey: 'PORTAL_VEIN_VEL', date: '2026-11-24', carePhase: '术后80天', value: 22.4, unit: 'cm/s', method: '多普勒超声', org: '演示儿童医学中心' },
        /* INR_COAG, PELD_RAW_RECORD */
        { metricKey: 'INR_COAG', date: '2026-09-02', carePhase: 'Kasai术前基线', value: 1.08, unit: '比值', method: '凝血四项', org: '演示儿童医学中心' },
        { metricKey: 'INR_COAG', date: '2026-11-24', carePhase: '术后80天', value: 1.02, unit: '比值', method: '凝血四项', org: '演示儿童医学中心' },
        { metricKey: 'PELD_RAW_RECORD', date: '2026-09-02', carePhase: '术前病历抄录', value: 9, unit: '分', method: '门诊病历抄录', org: '演示儿童医学中心' },
        { metricKey: 'PELD_RAW_RECORD', date: '2026-11-24', carePhase: '术后80天病历抄录', value: -2, unit: '分', method: '门诊病历抄录', org: '演示儿童医学中心' },
        /* VITAMINS */
        { metricKey: 'VITAMIN_25OHD', date: '2026-09-04', carePhase: '术前营养评估', value: 18.4, unit: 'ng/mL', method: '质谱法', org: '演示儿童医学中心' },
        { metricKey: 'VITAMIN_25OHD', date: '2026-11-24', carePhase: '术后80天', value: 34.8, unit: 'ng/mL', method: '质谱法', org: '演示儿童医学中心' },
        { metricKey: 'VITAMIN_A_LEVEL', date: '2026-09-04', carePhase: '术前营养评估', value: 0.62, unit: 'μmol/L', method: 'HPLC', org: '演示儿童医学中心' },
        { metricKey: 'VITAMIN_A_LEVEL', date: '2026-11-24', carePhase: '术后80天', value: 1.04, unit: 'μmol/L', method: 'HPLC', org: '演示儿童医学中心' },
        { metricKey: 'VITAMIN_E_LEVEL', date: '2026-09-04', carePhase: '术前营养评估', value: 4.8, unit: 'mg/L', method: 'HPLC', org: '演示儿童医学中心' },
        { metricKey: 'VITAMIN_E_LEVEL', date: '2026-11-24', carePhase: '术后80天', value: 9.2, unit: 'mg/L', method: 'HPLC', org: '演示儿童医学中心' },
        /* GROWTH */
        { metricKey: 'WEIGHT_KG', date: '2026-09-04', carePhase: 'Kasai术前基线', value: 4.78, unit: 'kg', method: '门诊婴儿秤', org: '演示儿童医学中心' },
        { metricKey: 'WEIGHT_KG', date: '2026-10-25', carePhase: '术后7周', value: 5.72, unit: 'kg', method: '门诊婴儿秤', org: '演示儿童医学中心' },
        { metricKey: 'WEIGHT_KG', date: '2026-11-24', carePhase: '术后80天', value: 6.45, unit: 'kg', method: '家里婴儿秤', org: '张妈妈代记' },
        { metricKey: 'HEIGHT_CM', date: '2026-09-04', carePhase: '卧位身长', value: 56.5, unit: 'cm', method: '卧位身长量板', org: '演示儿童医学中心' },
        { metricKey: 'HEIGHT_CM', date: '2026-10-25', carePhase: '卧位身长', value: 60.4, unit: 'cm', method: '卧位身长量板', org: '演示儿童医学中心' },
        { metricKey: 'HEIGHT_CM', date: '2026-11-24', carePhase: '卧位身长', value: 63.2, unit: 'cm', method: '卧位身长量板', org: '演示儿童医学中心' },
        { metricKey: 'WAZ_ZSCORE', date: '2026-09-04', carePhase: '术前', value: -1.42, unit: 'SD', method: 'WHO标准', org: '营养科病历抄录' },
        { metricKey: 'WAZ_ZSCORE', date: '2026-11-24', carePhase: '术后80天', value: -0.80, unit: 'SD', method: 'WHO标准', org: '营养科病历抄录' },
        { metricKey: 'HAZ_ZSCORE', date: '2026-09-04', carePhase: '术前', value: -1.35, unit: 'SD', method: 'WHO标准', org: '营养科病历抄录' },
        { metricKey: 'HAZ_ZSCORE', date: '2026-11-24', carePhase: '术后80天', value: -0.90, unit: 'SD', method: 'WHO标准', org: '营养科病历抄录' },
        /* ADHERENCE & CALORIE */
        { metricKey: 'DAILY_CALORIE_KCAL_KG', date: '2026-09-04', carePhase: '术前', value: 102, unit: 'kcal/kg/d', method: '家长喂养日记', org: '张妈妈代记' },
        { metricKey: 'DAILY_CALORIE_KCAL_KG', date: '2026-10-25', carePhase: '术后7周', value: 120, unit: 'kcal/kg/d', method: '家长喂养日记', org: '张妈妈代记' },
        { metricKey: 'DAILY_CALORIE_KCAL_KG', date: '2026-11-24', carePhase: '术后80天', value: 125, unit: 'kcal/kg/d', method: '家长喂养日记', org: '张妈妈代记' },
        { metricKey: 'MED_ADHERENCE_PCT', date: '2026-10-28', carePhase: '出院后', value: 95, unit: '%', method: '服药打卡', org: '张妈妈代记' },
        { metricKey: 'MED_ADHERENCE_PCT', date: '2026-11-24', carePhase: '术后80天', value: 97, unit: '%', method: '服药打卡', org: '张妈妈代记' }
      ],
      meds: [
        { name: '熊去氧胆酸片（照处方抄录）', schedule: '每日按处方分次随奶喂服（以处方为准，不自行换算增减）', since: '2026-09-15', note: '演示儿童医学中心小儿外科处方' },
        { name: '预防性口服抗生素（照处方抄录）', schedule: '每日按小儿外科随访医嘱口服预防胆管炎（以处方为准）', since: '2026-09-18', note: '随访期继续' },
        { name: '脂溶性维生素 A / D / E / K 滴剂', schedule: '每日随高 MCT 配方奶喂服（以营养科及小儿外科处方为准）', since: '2026-09-16', note: '按期复查血浓度' }
      ],
      visitPrep: [
        { kind: 'followup_node', content: '术后 3 个月小儿外科 + 退黄生化 + 腹部超声复查（计划日 2026-12-06）', sourceRef: 'Kasai 术后随访节点', addedOn: '2026-11-24', answeredOn: null },
        { kind: 'question', content: '预防性口服抗生素还需要按目前频率继续多久，下一步何时复查停药指征？', sourceRef: '10月胆管炎恢复后用药核对', addedOn: '2026-11-24', answeredOn: null },
        { kind: 'question', content: '目前体重和身长 Z-score 已追赶至 -0.8 SD，高 MCT 配方奶比例是否维持现状？', sourceRef: '营养门诊记录', addedOn: '2026-11-24', answeredOn: null },
        { kind: 'question', content: '满 5 月龄后的常规预防接种（如脊灰/百白破）可否按正常计划补种？', sourceRef: '社区儿保科咨询需要主诊意见', addedOn: '2026-11-25', answeredOn: null }
      ],
      feelings: [
        { kind: 'post_kasai_anxiety', notedOn: '2026-10-13', topic: '术后突发发热与便色变浅的夜间紧张（私密）', body: '昨天半夜看到尿布便色突然变回浅米白、体温升到 38.4℃ 时手都在抖，幸好把急诊红旗清单贴在冰箱上，收拾资料袋半小时就赶到医院。记录在此提醒自己冷静，本段为家长私密感受，不带进复诊导出或 AI 对话。', author: '张妈妈', private: true }
      ],
      reports: [
        { reportKey: 'rep-a1', title: 'Kasai 肝门空肠吻合术手术记录与出院小结', kind: 'Kasai手术记录', reportedOn: '2026-09-18', sourceState: '原件已登记', keyFinding: '生后第 52 天行 Kasai HPE；术后排出淡黄至亮黄胆汁便（比色卡 4→5 号）。' },
        { reportKey: 'rep-a2', title: '术后第 80 天退黄肝功生化与凝血/维生素复查', kind: '退黄肝功生化', reportedOn: '2026-11-24', sourceState: '原件已登记', keyFinding: 'TBIL 28.5 μmol/L，DBIL 16.2 μmol/L，GGT 312 U/L，sBA 38.4 μmol/L，ALB 40.2 g/L，INR 1.02，PLT 295。' }
      ],
      docs: [
        { name: '2026-09-18_张小宝_Kasai手术出院小结.pdf', docType: '手术出院小结', docDate: '2026-09-18', state: '已核对' },
        { name: '2026-10-22_张小宝_胆管炎住院出院小结.pdf', docType: '住院出院小结', docDate: '2026-10-22', state: '已核对' },
        { name: '2026-11-24_张小宝_术后80天生化与超声报告.pdf', docType: '生化及超声原件', docDate: '2026-11-24', state: '已核对' }
      ],
      hospitals: [
        { name: '演示儿童医学中心', dept: '小儿外科 / 胆道闭锁专病随访门诊', contact: '每周二、周四上午专病随访；急诊发热+陶土便绿色通道' },
        { name: '演示儿童医学中心营养科', dept: '儿童肝病临床营养门诊', contact: 'MCT 强化配方与生长 Z-score 定期评估' }
      ],
      savedTrials: [
        { nctId: 'NCT04770922', tierLabel: '字段都对得上', matchedCount: 3, checkedCount: 3, unknownCount: 1, statusNote: '登记状态，未核实（含中国中心）' }
      ]
    },

    {
      id: 'profile-b',
      name: '刘小玥',
      ageYears: 5.5,
      isDemo: true,
      tag: '女 · 5 岁 6 个月 · 生后第 68 天行 Kasai 手术（自体肝存活 5 年 4 个月）· 刘爸爸代记',
      headline: '刘小玥（化名）Kasai 术后自体肝长期存活 5 年 4 个月。日常大便比色卡稳定 6–7 号（近 3 年无胆管炎发作，CHOLANGITIS_FLARE_GRADE = 0）；目前重点追踪门脉高压与脾亢（超声脾肋下 3.2 cm、PLT 112×10⁹/L、胃镜轻度食管静脉曲张无红色征，PORTAL_VARICES_RISK_GRADE = 2），站位身高 109.8 cm，移植评估准备材料已归集 5 项已有 / 1 项待补。',
      anchorDate: '2021-07-20',
      anchorLabel: 'Kasai 葛西手术随访起点',
      actionPlan: '【长期随访与防出血注意事项原话抄录】1. 胃镜提示食管下段轻度静脉曲张（无红色征），日常进食软烂细嚼，避免带刺鱼骨、坚硬油炸物及剧烈腹部撞击运动；2. 若出现呕血、柏油样黑便、面色苍白乏力或突然发热（≥38.0℃）伴便色变浅，立即携全部门诊资料急诊就诊；3. 熊去氧胆酸、脂溶性维生素及复查频率以儿童肝病联合门诊医嘱为准。',
      dashKeys: ['INFANT_STOOL_CARD_GRADE', 'TBIL', 'PORTAL_VARICES_RISK_GRADE', 'PLATELET_COUNT'],
      kasaiRecord: {
        bornDate: '2021-05-13',
        dxDate: '2021-07-16',
        kasaiDate: '2021-07-20',
        kasaiAgeDays: 68,
        cholangiographyVerbatim: '2021-07 手术记录原话摘录：肝门纤维块切除后行 Kasai 肝门空肠吻合术（生后第 68 天）；术后前 2 年发生 2 次胆管炎住院，近 3 年平稳。',
        biliaryDrainageNote: '大便长期稳定呈金黄至黄绿色（比色卡 6–7 号）；近半年 TBIL 波动于 34–38 μmol/L，DBIL 19–22 μmol/L。',
        postKasaiMilestoneNote: '每 3–6 个月儿童肝病联合门诊随访血常规、肝功生化、凝血 INR 及门静脉超声；年度评估内镜与营养生长。',
        caregiverProxyText: '刘爸爸负责化验单与超声/胃镜报告归档，刘妈妈负责幼儿园/学前饮食软食交代与日常服药打卡。',
        reportOrg: '演示儿童医学中心（儿童肝病联合门诊）',
        reportRef: 'HPE-2021-0720（化名脱敏）'
      },
      stoolColorLogs: [
        { observedOn: '2026-03-15', stoolCardNum: 6, dailyStoolCount: 1.5, yellowStoolRatio: 100, photoState: '无照片', observerRole: '刘妈妈', tbilPairedVal: 34.8, stoolNote: '日常金黄色成形软便，无陶土白便' },
        { observedOn: '2026-06-18', stoolCardNum: 7, dailyStoolCount: 1.5, yellowStoolRatio: 100, photoState: '有（本机相册已留档）', observerRole: '刘爸爸', tbilPairedVal: 35.4, stoolNote: '黄绿便，外观同前' },
        { observedOn: '2026-09-20', stoolCardNum: 6, dailyStoolCount: 1.0, yellowStoolRatio: 100, photoState: '无照片', observerRole: '刘妈妈', tbilPairedVal: 38.2, stoolNote: '日常金黄色成形便，无黑便/血丝' },
        { observedOn: '2026-11-22', stoolCardNum: 6, dailyStoolCount: 1.5, yellowStoolRatio: 100, photoState: '有（本机相册已留档）', observerRole: '刘爸爸', tbilPairedVal: 36.8, stoolNote: '大便颜色稳定 6 号金黄' }
      ],
      cholangitisEpisodes: [
        {
          episodeOn: '2023-04-10',
          dischargeOn: '2023-04-19',
          peakTempC: 38.9,
          stoolCardNum: 3,
          cholangitisFlareLevel: 2,
          crpMgL: 51.0,
          tbilPairedVal: 64.5,
          redflagNote: '历史归档（术后第 2 年）：发热伴便色变浅入院抗感染 9 天后恢复；近 3 年再无胆管炎发作（CHOLANGITIS_FLARE_GRADE 均记录为 0）。',
          dischargeSummaryRaw: '出院小结原话：静脉抗感染治疗后体温正常、便色恢复黄色，出院随访。',
          org: '演示儿童医学中心',
          note: '历史归档事件'
        }
      ],
      treatments: [
        {
          courseKind: 'udca_choleretic',
          title: '熊去氧胆酸长期利胆（照处方抄录）',
          regimenText: '照处方抄录：每日两次口服熊去氧胆酸，随餐服用（以儿童肝病门诊处方为准）。',
          startDate: '2025-11-28',
          endDate: null,
          adherencePct: 98,
          dailyCalorieKcalKg: null,
          statusText: '在用中'
        },
        {
          courseKind: 'vitamin_adek',
          title: '脂溶性维生素 D / E / K 维持补充',
          regimenText: '照处方抄录：口服维生素 D3 与维生素 E，每半年复查血浓度与凝血 INR（以处方为准）。',
          startDate: '2025-11-28',
          endDate: null,
          adherencePct: 96,
          dailyCalorieKcalKg: null,
          statusText: '在用中'
        },
        {
          courseKind: 'mct_high_calorie',
          title: '软食三餐 + MCT 营养粉加餐（95 kcal/kg/d）',
          regimenText: '营养科记录：普通软食三餐避硬刺，睡前加餐 MCT 营养粉，全天热卡约 95 kcal/kg/d。',
          startDate: '2026-01-10',
          endDate: null,
          adherencePct: 94,
          dailyCalorieKcalKg: 95,
          statusText: '在用中'
        }
      ],
      portalHypertensionScreens: [
        {
          screenedOn: '2026-05-18',
          trackKind: 'ultrasound',
          spleenBelowRibCm: 2.8,
          portalVeinVelCms: 17.8,
          pltCount: 124,
          varicesScreenLevel: 2,
          ultrasoundEchoNote: '2026-05 超声原文：肝脏表面欠光滑、回声增粗不均；脾脏增大，肋下 2.8 cm；门静脉流速 17.8 cm/s，未见腹水。',
          endoscopyVerbatimNote: '暂未复查胃镜（按年度安排）。',
          dietPrecautionNote: '软食，避免带刺带骨食物。',
          nextDueNote: '半年后复查超声并安排胃镜评估',
          org: '演示儿童医学中心超声科'
        },
        {
          screenedOn: '2026-11-20',
          trackKind: 'combined',
          spleenBelowRibCm: 3.2,
          portalVeinVelCms: 16.5,
          pltCount: 112,
          varicesScreenLevel: 2,
          ultrasoundEchoNote: '2026-11 超声原文：脾脏肋下 3.2 cm，门静脉主干流速 16.5 cm/s，门静脉海绵样变未见，腹腔少量生理性液性暗区不除外。',
          endoscopyVerbatimNote: '胃镜原文摘录：食管下段见 2 条轻度静脉曲张（F1 级），表面光滑无红色征（RC-），胃底未见明显曲张静脉。',
          dietPrecautionNote: '坚持软食避硬刺，幼儿园午睡后避免剧烈碰撞腹部；家长随身备急救联系卡。',
          nextDueNote: '3 个月复查血小板与肝功生化，6 个月复查门静脉超声',
          org: '演示儿童医学中心消化内镜/超声科'
        }
      ],
      peldTransplantChecklists: [
        { entryKind: 'peld_snapshot', itemName: '2026-11-20 PELD 客观要素快照（病历抄录 4 分）', materialStatus: '已有', storageWhere: '儿童肝病联合门诊病历', tbilVal: 36.8, inrVal: 1.18, albVal: 36.5, peldRawRecord: 4, loggedOn: '2026-11-20', note: '仅照抄病历中医生记录的 PELD 4 分，本台只做材料归集，不作移植指征或排序判断' },
        { entryKind: 'transplant_material', itemName: '1. 2021 年 Kasai 手术记录与病理报告', materialStatus: '已有', storageWhere: '家里灰色资料盒', loggedOn: '2021-08-05', note: '已归档原件' },
        { entryKind: 'transplant_material', itemName: '2. 既往 2 次胆管炎住院出院小结', materialStatus: '已有', storageWhere: '家里灰色资料盒', loggedOn: '2023-04-19', note: '均已归档' },
        { entryKind: 'transplant_material', itemName: '3. 近 1 年全部生化与凝血/血常规报告', materialStatus: '已有', storageWhere: '本台化验台账 + 文件夹', loggedOn: '2026-11-20', note: '含 6 次连续记录' },
        { entryKind: 'transplant_material', itemName: '4. 2026-11 腹部超声与食管胃镜完整报告', materialStatus: '已有', storageWhere: '手机扫描件 + 纸质报告', loggedOn: '2026-11-20', note: '含内镜图文' },
        { entryKind: 'transplant_material', itemName: '5. 疫苗接种记录与血型核对单', materialStatus: '已有', storageWhere: '预防接种本拍照归档', loggedOn: '2026-09-01', note: '入园前已核对' },
        { entryKind: 'transplant_material', itemName: '6. 外地异地就医备案/医保资料更新件', materialStatus: '待补', storageWhere: '待家长抽空线上办理更新', loggedOn: '2026-11-20', note: '备忘归集用，政策以当地医保局为准' }
      ],
      growthNutritionLogs: [
        {
          measuredOn: '2026-03-15',
          heightMode: '站位身高（2岁后独立可比组）',
          heightCm: 106.2,
          weightKg: 17.0,
          hazZscore: -1.30,
          wazZscore: -1.12,
          dailyCalorieKcalKg: 92,
          vit25ohdNgMl: 29.5,
          vitAUmolL: 0.92,
          vitEMgL: 8.1,
          mctFeedingNote: '普通软食三餐 + 睡前 MCT 营养粉。',
          vitaminAdekNote: '血清 25(OH)D 29.5 ng/mL，按处方继续补充。',
          org: '演示儿童医学中心营养科'
        },
        {
          measuredOn: '2026-11-20',
          heightMode: '站位身高（2岁后独立可比组）',
          heightCm: 109.8,
          weightKg: 18.2,
          hazZscore: -1.20,
          wazZscore: -1.00,
          dailyCalorieKcalKg: 95,
          vit25ohdNgMl: 33.4,
          vitAUmolL: 1.01,
          vitEMgL: 8.8,
          mctFeedingNote: '站位身高 109.8 cm（HAZ -1.2 SD），体重 18.2 kg（WAZ -1.0 SD）；幼儿园午餐由老师协助准备软食避硬刺。',
          vitaminAdekNote: '25(OH)D 33.4 ng/mL、VitA 1.01 μmol/L、VitE 8.8 mg/L 平稳达标。',
          org: '演示儿童医学中心营养科'
        },
        {
          measuredOn: '2026-11-20',
          heightMode: '卧位身长（2岁前独立可比组）',
          heightCm: 111.0,
          weightKg: 18.2,
          hazZscore: null,
          wazZscore: null,
          dailyCalorieKcalKg: 95,
          vit25ohdNgMl: 33.4,
          vitAUmolL: 1.01,
          vitEMgL: 8.8,
          mctFeedingNote: '家里床旁卧位量板记录（验证卧位身长与站位身高拆组不连线）。',
          vitaminAdekNote: '同日。',
          org: '刘爸爸代记'
        }
      ],
      labs: [
        /* INFANT_STOOL_CARD_GRADE (dots) */
        { metricKey: 'INFANT_STOOL_CARD_GRADE', date: '2026-03-15', carePhase: '春季随访', value: 6, unit: '号', method: '家长比色卡', org: '刘妈妈代记' },
        { metricKey: 'INFANT_STOOL_CARD_GRADE', date: '2026-06-18', carePhase: '年中随访', value: 7, unit: '号', method: '家长比色卡', org: '刘爸爸代记' },
        { metricKey: 'INFANT_STOOL_CARD_GRADE', date: '2026-09-20', carePhase: '秋季随访', value: 6, unit: '号', method: '家长比色卡', org: '刘妈妈代记' },
        { metricKey: 'INFANT_STOOL_CARD_GRADE', date: '2026-11-22', carePhase: '联合随访', value: 6, unit: '号', method: '家长比色卡', org: '刘爸爸代记' },
        { metricKey: 'DAILY_STOOL_COUNT', date: '2026-03-15', carePhase: '春季随访', value: 1.5, unit: '次/天', method: '日常记录', org: '刘妈妈代记' },
        { metricKey: 'DAILY_STOOL_COUNT', date: '2026-11-22', carePhase: '联合随访', value: 1.5, unit: '次/天', method: '日常记录', org: '刘爸爸代记' },
        { metricKey: 'YELLOW_STOOL_RATIO', date: '2026-03-15', carePhase: '春季随访', value: 100, unit: '%', method: '周统计', org: '刘妈妈代记' },
        { metricKey: 'YELLOW_STOOL_RATIO', date: '2026-11-22', carePhase: '联合随访', value: 100, unit: '%', method: '周统计', org: '刘爸爸代记' },
        /* TBIL / DBIL / SBA / GGT */
        { metricKey: 'TBIL', date: '2026-03-15', carePhase: '春季随访', value: 34.8, unit: 'μmol/L', method: '生化酶法', org: '演示儿童医学中心' },
        { metricKey: 'TBIL', date: '2026-05-18', carePhase: '半年度随访', value: 35.4, unit: 'μmol/L', method: '生化酶法', org: '演示儿童医学中心' },
        { metricKey: 'TBIL', date: '2026-09-20', carePhase: '秋季随访', value: 38.2, unit: 'μmol/L', method: '生化酶法', org: '演示儿童医学中心' },
        { metricKey: 'TBIL', date: '2026-11-20', carePhase: '年度联合随访', value: 36.8, unit: 'μmol/L', method: '生化酶法', org: '演示儿童医学中心' },
        { metricKey: 'DBIL', date: '2026-03-15', carePhase: '春季随访', value: 19.6, unit: 'μmol/L', method: '生化酶法', org: '演示儿童医学中心' },
        { metricKey: 'DBIL', date: '2026-05-18', carePhase: '半年度随访', value: 20.1, unit: 'μmol/L', method: '生化酶法', org: '演示儿童医学中心' },
        { metricKey: 'DBIL', date: '2026-09-20', carePhase: '秋季随访', value: 22.0, unit: 'μmol/L', method: '生化酶法', org: '演示儿童医学中心' },
        { metricKey: 'DBIL', date: '2026-11-20', carePhase: '年度联合随访', value: 21.4, unit: 'μmol/L', method: '生化酶法', org: '演示儿童医学中心' },
        { metricKey: 'SBA', date: '2026-03-15', carePhase: '春季随访', value: 42.0, unit: 'μmol/L', method: '酶循环法', org: '演示儿童医学中心' },
        { metricKey: 'SBA', date: '2026-09-20', carePhase: '秋季随访', value: 49.2, unit: 'μmol/L', method: '酶循环法', org: '演示儿童医学中心' },
        { metricKey: 'SBA', date: '2026-11-20', carePhase: '年度联合随访', value: 46.5, unit: 'μmol/L', method: '酶循环法', org: '演示儿童医学中心' },
        { metricKey: 'GGT', date: '2026-03-15', carePhase: '春季随访', value: 182, unit: 'U/L', method: '生化酶法', org: '演示儿童医学中心' },
        { metricKey: 'GGT', date: '2026-09-20', carePhase: '秋季随访', value: 174, unit: 'U/L', method: '生化酶法', org: '演示儿童医学中心' },
        { metricKey: 'GGT', date: '2026-11-20', carePhase: '年度联合随访', value: 168, unit: 'U/L', method: '生化酶法', org: '演示儿童医学中心' },
        /* CHOLANGITIS_FLARE_GRADE (dots), BODY_TEMP_MAX, CRP_LEVEL */
        { metricKey: 'CHOLANGITIS_FLARE_GRADE', date: '2026-03-15', carePhase: '春季随访', value: 0, unit: '级', method: '红旗观察', org: '刘爸爸代记' },
        { metricKey: 'CHOLANGITIS_FLARE_GRADE', date: '2026-06-18', carePhase: '年中随访', value: 0, unit: '级', method: '红旗观察', org: '刘爸爸代记' },
        { metricKey: 'CHOLANGITIS_FLARE_GRADE', date: '2026-09-20', carePhase: '秋季随访', value: 0, unit: '级', method: '红旗观察', org: '刘爸爸代记' },
        { metricKey: 'CHOLANGITIS_FLARE_GRADE', date: '2026-11-20', carePhase: '年度联合随访', value: 0, unit: '级', method: '红旗观察', org: '刘爸爸代记' },
        { metricKey: 'BODY_TEMP_MAX', date: '2026-03-15', carePhase: '春季随访', value: 36.5, unit: '℃', method: '耳温枪', org: '刘妈妈代记' },
        { metricKey: 'BODY_TEMP_MAX', date: '2026-11-20', carePhase: '年度联合随访', value: 36.6, unit: '℃', method: '耳温枪', org: '刘爸爸代记' },
        { metricKey: 'CRP_LEVEL', date: '2026-03-15', carePhase: '春季随访', value: 2.1, unit: 'mg/L', method: '免疫比浊法', org: '演示儿童医学中心' },
        { metricKey: 'CRP_LEVEL', date: '2026-11-20', carePhase: '年度联合随访', value: 1.9, unit: 'mg/L', method: '免疫比浊法', org: '演示儿童医学中心' },
        /* ALT / AST / ALBUMIN */
        { metricKey: 'ALT', date: '2026-03-15', carePhase: '春季随访', value: 49, unit: 'U/L', method: '生化', org: '演示儿童医学中心' },
        { metricKey: 'ALT', date: '2026-11-20', carePhase: '年度联合随访', value: 46, unit: 'U/L', method: '生化', org: '演示儿童医学中心' },
        { metricKey: 'AST', date: '2026-03-15', carePhase: '春季随访', value: 61, unit: 'U/L', method: '生化', org: '演示儿童医学中心' },
        { metricKey: 'AST', date: '2026-11-20', carePhase: '年度联合随访', value: 58, unit: 'U/L', method: '生化', org: '演示儿童医学中心' },
        { metricKey: 'ALBUMIN', date: '2026-03-15', carePhase: '春季随访', value: 37.4, unit: 'g/L', method: '生化', org: '演示儿童医学中心' },
        { metricKey: 'ALBUMIN', date: '2026-11-20', carePhase: '年度联合随访', value: 36.5, unit: 'g/L', method: '生化', org: '演示儿童医学中心' },
        /* PORTAL_VARICES_RISK_GRADE (dots), PLT, SPLEEN, PORTAL_VEIN_VEL */
        { metricKey: 'PORTAL_VARICES_RISK_GRADE', date: '2026-05-18', carePhase: '超声筛查', value: 2, unit: '级', method: '超声+PLT', org: '演示儿童医学中心' },
        { metricKey: 'PORTAL_VARICES_RISK_GRADE', date: '2026-11-20', carePhase: '超声+胃镜', value: 2, unit: '级', method: '胃镜F1/RC-', org: '演示儿童医学中心' },
        { metricKey: 'PLATELET_COUNT', date: '2026-03-15', carePhase: '春季随访', value: 128, unit: '×10⁹/L', method: '血常规', org: '演示儿童医学中心' },
        { metricKey: 'PLATELET_COUNT', date: '2026-05-18', carePhase: '半年度随访', value: 124, unit: '×10⁹/L', method: '血常规', org: '演示儿童医学中心' },
        { metricKey: 'PLATELET_COUNT', date: '2026-09-20', carePhase: '秋季随访', value: 118, unit: '×10⁹/L', method: '血常规', org: '演示儿童医学中心' },
        { metricKey: 'PLATELET_COUNT', date: '2026-11-20', carePhase: '年度联合随访', value: 112, unit: '×10⁹/L', method: '血常规', org: '演示儿童医学中心' },
        { metricKey: 'SPLEEN_BELOW_RIB_CM', date: '2026-05-18', carePhase: '超声随访', value: 2.8, unit: 'cm', method: '腹部超声', org: '演示儿童医学中心' },
        { metricKey: 'SPLEEN_BELOW_RIB_CM', date: '2026-11-20', carePhase: '超声随访', value: 3.2, unit: 'cm', method: '腹部超声', org: '演示儿童医学中心' },
        { metricKey: 'PORTAL_VEIN_VEL', date: '2026-05-18', carePhase: '超声随访', value: 17.8, unit: 'cm/s', method: '多普勒超声', org: '演示儿童医学中心' },
        { metricKey: 'PORTAL_VEIN_VEL', date: '2026-11-20', carePhase: '超声随访', value: 16.5, unit: 'cm/s', method: '多普勒超声', org: '演示儿童医学中心' },
        /* INR_COAG, PELD_RAW_RECORD */
        { metricKey: 'INR_COAG', date: '2026-03-15', carePhase: '春季随访', value: 1.14, unit: '比值', method: '凝血四项', org: '演示儿童医学中心' },
        { metricKey: 'INR_COAG', date: '2026-11-20', carePhase: '年度联合随访', value: 1.18, unit: '比值', method: '凝血四项', org: '演示儿童医学中心' },
        { metricKey: 'PELD_RAW_RECORD', date: '2026-03-15', carePhase: '病历抄录', value: 3, unit: '分', method: '门诊病历抄录', org: '演示儿童医学中心' },
        { metricKey: 'PELD_RAW_RECORD', date: '2026-11-20', carePhase: '病历抄录', value: 4, unit: '分', method: '门诊病历抄录', org: '演示儿童医学中心' },
        /* VITAMINS */
        { metricKey: 'VITAMIN_25OHD', date: '2026-03-15', carePhase: '春季随访', value: 29.5, unit: 'ng/mL', method: '质谱法', org: '演示儿童医学中心' },
        { metricKey: 'VITAMIN_25OHD', date: '2026-11-20', carePhase: '年度联合随访', value: 33.4, unit: 'ng/mL', method: '质谱法', org: '演示儿童医学中心' },
        { metricKey: 'VITAMIN_A_LEVEL', date: '2026-03-15', carePhase: '春季随访', value: 0.92, unit: 'μmol/L', method: 'HPLC', org: '演示儿童医学中心' },
        { metricKey: 'VITAMIN_A_LEVEL', date: '2026-11-20', carePhase: '年度联合随访', value: 1.01, unit: 'μmol/L', method: 'HPLC', org: '演示儿童医学中心' },
        { metricKey: 'VITAMIN_E_LEVEL', date: '2026-03-15', carePhase: '春季随访', value: 8.1, unit: 'mg/L', method: 'HPLC', org: '演示儿童医学中心' },
        { metricKey: 'VITAMIN_E_LEVEL', date: '2026-11-20', carePhase: '年度联合随访', value: 8.8, unit: 'mg/L', method: 'HPLC', org: '演示儿童医学中心' },
        /* GROWTH */
        { metricKey: 'WEIGHT_KG', date: '2026-03-15', carePhase: '春季随访', value: 17.0, unit: 'kg', method: '门诊体重秤', org: '演示儿童医学中心' },
        { metricKey: 'WEIGHT_KG', date: '2026-11-20', carePhase: '年度联合随访', value: 18.2, unit: 'kg', method: '门诊体重秤', org: '演示儿童医学中心' },
        { metricKey: 'HEIGHT_CM', date: '2026-03-15', carePhase: '站位身高', value: 106.2, unit: 'cm', method: '站位身高计', org: '演示儿童医学中心' },
        { metricKey: 'HEIGHT_CM', date: '2026-11-20', carePhase: '站位身高', value: 109.8, unit: 'cm', method: '站位身高计', org: '演示儿童医学中心' },
        { metricKey: 'WAZ_ZSCORE', date: '2026-03-15', carePhase: '春季随访', value: -1.12, unit: 'SD', method: 'WHO标准', org: '营养科病历抄录' },
        { metricKey: 'WAZ_ZSCORE', date: '2026-11-20', carePhase: '年度联合随访', value: -1.00, unit: 'SD', method: 'WHO标准', org: '营养科病历抄录' },
        { metricKey: 'HAZ_ZSCORE', date: '2026-03-15', carePhase: '春季随访', value: -1.30, unit: 'SD', method: 'WHO标准', org: '营养科病历抄录' },
        { metricKey: 'HAZ_ZSCORE', date: '2026-11-20', carePhase: '年度联合随访', value: -1.20, unit: 'SD', method: 'WHO标准', org: '营养科病历抄录' },
        /* ADHERENCE & CALORIE */
        { metricKey: 'DAILY_CALORIE_KCAL_KG', date: '2026-03-15', carePhase: '春季随访', value: 92, unit: 'kcal/kg/d', method: '饮食记录', org: '刘妈妈代记' },
        { metricKey: 'DAILY_CALORIE_KCAL_KG', date: '2026-11-20', carePhase: '年度联合随访', value: 95, unit: 'kcal/kg/d', method: '饮食记录', org: '刘妈妈代记' },
        { metricKey: 'MED_ADHERENCE_PCT', date: '2026-05-18', carePhase: '半年度随访', value: 96, unit: '%', method: '服药打卡', org: '刘爸爸代记' },
        { metricKey: 'MED_ADHERENCE_PCT', date: '2026-11-20', carePhase: '年度联合随访', value: 98, unit: '%', method: '服药打卡', org: '刘爸爸代记' }
      ],
      meds: [
        { name: '熊去氧胆酸片（照处方抄录）', schedule: '每日早晚两次随餐口服（以儿童肝病门诊处方为准）', since: '2025-11-28', note: '长期维持利胆' },
        { name: '脂溶性维生素 D3 与维生素 E（照处方抄录）', schedule: '每日一次口服（以处方为准，不自行换算增减）', since: '2025-11-28', note: '每半年复查血浓度' }
      ],
      visitPrep: [
        { kind: 'followup_node', content: '3 个月血小板与肝功生化复查（计划日 2027-02-20）', sourceRef: '门脉高压脾亢追踪节点', addedOn: '2026-11-20', answeredOn: null },
        { kind: 'question', content: '本次血小板 112×10⁹/L、胃镜轻度曲张无红色征，下一次复查胃镜间隔按 1 年还是半年安排？', sourceRef: '2026-11 胃镜与血常规报告', addedOn: '2026-11-20', answeredOn: null },
        { kind: 'question', content: '幼儿园体育活动及日常饮食避硬刺的具体边界有哪些需要注意？', sourceRef: '入园沟通备忘', addedOn: '2026-11-21', answeredOn: null }
      ],
      feelings: [
        { kind: 'family', notedOn: '2026-11-21', topic: '门脉高压随访与幼儿园饮食沟通心情（私密）', body: '看到血小板降到 112、做胃镜查出轻度静脉曲张，心里沉了一下，但也庆幸没有红色征且孩子精神胃口都很好。把移植评估材料提前整理在袋子里心里更有底，本段为家长私密感受，严格三出口隔离。', author: '刘爸爸', private: true }
      ],
      reports: [
        { reportKey: 'rep-b1', title: '2026-11 腹部超声与胃镜食管静脉曲张筛查报告', kind: '门脉与内镜筛查', reportedOn: '2026-11-20', sourceState: '原件已登记', keyFinding: '脾肋下 3.2 cm，门静脉流速 16.5 cm/s，PLT 112×10⁹/L；胃镜食管下段轻度静脉曲张（F1，无红色征）。' },
        { reportKey: 'rep-b2', title: '2026-11 年度联合随访生化与凝血报告', kind: '退黄肝功生化', reportedOn: '2026-11-20', sourceState: '原件已登记', keyFinding: 'TBIL 36.8 μmol/L，DBIL 21.4 μmol/L，ALB 36.5 g/L，INR 1.18，病历抄录 PELD 4 分。' }
      ],
      docs: [
        { name: '2021-08-05_刘小玥_Kasai手术记录与病理.pdf', docType: '手术出院小结', docDate: '2021-08-05', state: '已核对' },
        { name: '2026-11-20_刘小玥_胃镜及门静脉超声报告.pdf', docType: '内镜与超声原件', docDate: '2026-11-20', state: '已核对' }
      ],
      hospitals: [
        { name: '演示儿童医学中心', dept: '儿童肝病联合门诊 / 小儿消化内镜中心', contact: '每 3–6 个月门脉高压与血小板随访' },
        { name: '演示移植评估随访门诊', dept: '儿童肝移植多学科评估档案归集点', contact: '材料清单建档留存备查' }
      ],
      savedTrials: [
        { nctId: 'NCT05182491', tierLabel: '字段都对得上', matchedCount: 3, checkedCount: 3, unknownCount: 1, statusNote: '登记状态，未核实（含中国中心）' }
      ]
    }
  ]

  global.DEMO_DATA = {
    TODAY: TODAY,
    STOOL_PALETTE: STOOL_PALETTE,
    METRIC_GROUPS: METRIC_GROUPS,
    METRIC_DEFS: METRIC_DEFS,
    TRIAL_SAMPLES: TRIAL_SAMPLES,
    profiles: PROFILES
  }
})(typeof window !== 'undefined' ? window : globalThis)

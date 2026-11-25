/* 小黄宝 AtrePal · 演示数据（两套虚构合成档案）
 * 全部为**虚构合成数据**，不含任何真实病历；人名用化名，机构写"演示医院"。
 * 结构原则（docs/14-HTML-AND-DATA-CONTRACT.md）：事实层不跟页签走；页面只读派生读模型；差值/坐标只算不存。
 * 刻意没有的字段：severity / score / overall / grade / diagnosis / risk / dose / recommendation —— 这几类一旦出现，
 * 等于把"判断"偷偷存进事实层（docs/SPEC.md §5.1）。
 */
window.DEMO = {
  meta: {
    brand: '小黄宝 AtrePal',
    version: '0.1.0',
    updated: '2026-11-25',
    demo: true,
    disclaimer: '全部为虚构合成数据，仅用于原型演示，不含任何真实病历。本台不诊断、不判断病情轻重、不给处置建议。',
    today: '2026-11-25'
  },

  /* ---------- 指标目录（指标卡与一图秀共用同一份，保证组名/顺序/项数一致） ---------- */
  metricGroups: [
    { id: 'jaundice', name: '黄疸数值（化验面）', note: '这些是化验单上的数字，抄录不判断' },
    { id: 'stool', name: '大便颜色（家长比对卡）', note: '这是家长对着卡片记的颜色描述，不是数值，也不与化验比大小' },
    { id: 'growth', name: '生长与喂养（测量面）', note: '按测量方式分组；换方式不连线' }
  ],

  metrics: [
    { code: 'tbil', group: 'jaundice', name: '总胆红素', short: 'TBIL', unit: 'μmol/L', cat: 'lab', changeMode: 'pct', precision: 1, source: '生化报告' },
    { code: 'dbil', group: 'jaundice', name: '直接胆红素', short: 'DBIL', unit: 'μmol/L', cat: 'lab', changeMode: 'pct', precision: 1, source: '生化报告' },
    { code: 'tba', group: 'jaundice', name: '总胆汁酸', short: 'TBA', unit: 'μmol/L', cat: 'lab', changeMode: 'pct', precision: 1, source: '生化报告' },
    { code: 'ggt', group: 'jaundice', name: 'γ-谷氨酰转肽酶', short: 'GGT', unit: 'U/L', cat: 'lab', changeMode: 'pct', precision: 0, source: '生化报告' },
    { code: 'stool', group: 'stool', name: '大便颜色（比对卡）', short: 'STOOL', unit: '色阶档', cat: 'observation', changeMode: 'none', precision: 0, source: '家长对着颜色卡记录' },
    { code: 'weight', group: 'growth', name: '体重', short: 'WT', unit: 'kg', cat: 'measure', changeMode: 'abs', precision: 2, source: '门诊/家里秤' },
    { code: 'height', group: 'growth', name: '身长 / 身高', short: 'HT', unit: 'cm', cat: 'measure', changeMode: 'abs', precision: 1, source: '门诊量具', splitBy: 'heightMode' }
  ],

  /* 大便颜色卡：家长比对用的描述档（1 最浅 → 5 最常见黄色）。
     只描述颜色，不写"正常/异常"、不写阈值、不写该不该就医。 */
  stoolPalette: [
    { level: 1, label: '陶土白', swatch: '#f3efe6', hint: '像白陶土/粉笔那样发白' },
    { level: 2, label: '灰白', swatch: '#e6e2d8', hint: '发灰、几乎看不出黄' },
    { level: 3, label: '淡黄白', swatch: '#f0e2b8', hint: '有黄但很淡' },
    { level: 4, label: '淡黄', swatch: '#f2d68a', hint: '浅黄' },
    { level: 5, label: '黄', swatch: '#e9bf52', hint: '明显的黄' }
  ],

  /* ---------- 两套合成档案 ---------- */
  profiles: [
    {
      id: 'A',
      name: '小满',
      nameNote: '化名',
      sex: '女',
      ageLabel: '4 个月 12 天',
      bornDate: '2026-07-13',
      dxDate: '2026-09-08',
      kasaiDate: '2026-09-12',
      hospital: '演示医院（小儿外科）',
      stageNow: 'Kasai 术后第 74 天',
      nextVisit: { date: '2026-12-03', dept: '小儿外科随访门诊', item: '术后 3 个月复查' },
      /** 大便颜色记录：家长对着卡片选一档，可附照片说明（照片只在本地，原型不存文件） */
      stool: [
        { id: 'A-s1', date: '2026-09-20', level: 4, photo: '有（本机相册，未上传）', noteRaw: '出院后第 8 天', by: '妈妈' },
        { id: 'A-s2', date: '2026-10-18', level: 3, photo: '无', noteRaw: '这几天偏淡', by: '妈妈' },
        { id: 'A-s3', date: '2026-11-16', level: 4, photo: '有（本机相册，未上传）', noteRaw: '换配方后', by: '爸爸' }
      ],
      labs: [
        { id: 'A-l0', date: '2026-07-20', tbil: 214.6, dbil: 132.8, tba: 121.5, ggt: 486, alt: 112, ast: 136, lab: '演示医院检验科', unitNote: 'μmol/L（原报告单位）', method: '酶法' },
        { id: 'A-l1', date: '2026-09-09', tbil: 168.4, dbil: 102.6, tba: 96.2, ggt: 428, alt: 96, ast: 118, lab: '演示医院检验科', unitNote: 'μmol/L（原报告单位）', method: '酶法' },
        { id: 'A-l2', date: '2026-10-14', tbil: 96.8, dbil: 58.3, tba: 62.4, ggt: 316, alt: 74, ast: 92, lab: '演示医院检验科', unitNote: 'μmol/L（原报告单位）', method: '酶法' },
        { id: 'A-l3', date: '2026-11-18', tbil: 62.1, dbil: 34.7, tba: 41.8, ggt: 248, alt: 58, ast: 70, lab: '演示医院检验科', unitNote: 'μmol/L（原报告单位）', method: '酶法' }
      ],
      growth: {
        measures: [
          { id: 'A-g0', date: '2026-07-20', weight: 4.68, height: 55.2, heightMode: '卧位身长', scale: '门诊婴儿秤' },
          { id: 'A-g1', date: '2026-09-09', weight: 5.12, height: 58.4, heightMode: '卧位身长', scale: '门诊婴儿秤' },
          { id: 'A-g2', date: '2026-11-18', weight: 6.35, height: 63.1, heightMode: '卧位身长', scale: '家里婴儿秤' }
        ],
        nutrition: [
          { id: 'A-n1', date: '2026-09-20', feeding: '母乳 + 特殊配方', fortify: '热量强化（按出院医嘱执行）', mct: 'MCT 类补充', vitamins: '脂溶性维生素（按处方）', mealMinutes: 25, vomit: '偶有（本周 2 次）' },
          { id: 'A-n2', date: '2026-10-18', feeding: '特殊配方为主', fortify: '热量强化', mct: 'MCT 类补充', vitamins: '脂溶性维生素（按处方）', mealMinutes: 30, vomit: '少（本周 1 次）' },
          { id: 'A-n3', date: '2026-11-16', feeding: '特殊配方为主', fortify: '热量强化（已按门诊说明调整）', mct: 'MCT 类补充', vitamins: '脂溶性维生素（按处方）', mealMinutes: 28, vomit: '无记录' }
        ]
      },
      /** 术后随访节点：只提醒"该去查了"，不判断恢复好不好 */
      followups: [
        { id: 'A-f1', label: '术后 1 个月复查', dueDate: '2026-10-12', kind: '门诊 + 化验', place: '演示医院小儿外科', status: 'done', doneDate: '2026-10-14', noteRaw: '门诊记录原文摘录：精神好，进食可，嘱按期复查（原文以病历为准）' },
        { id: 'A-f2', label: '术后 2 个月化验', dueDate: '2026-11-12', kind: '化验', place: '演示医院检验科', status: 'done', doneDate: '2026-11-18', noteRaw: '报告原文摘录：总胆红素 62.1 μmol/L（原报告单位）' },
        { id: 'A-f3', label: '术后 3 个月复查', dueDate: '2026-12-12', kind: '门诊 + 超声', place: '演示医院小儿外科', status: 'todo', doneDate: '', noteRaw: '待去；本台只提醒日期，不判断该不该加做其他检查' },
        { id: 'A-f4', label: '生长与营养评估', dueDate: '2026-12-12', kind: '生长', place: '演示医院营养门诊', status: 'todo', doneDate: '', noteRaw: '与术后 3 个月复查同日' },
        { id: 'A-f5', label: '疫苗接种咨询', dueDate: '2026-12-20', kind: '咨询', place: '演示医院儿保科', status: 'todo', doneDate: '', noteRaw: '按接种门诊安排；具体能不能打要问医生' }
      ],
      /** 移植评估材料清单：只归集，不判断指征 */
      transplant: {
        note: '这份清单只做**材料归集**：把要带的材料放在一处，避免临时找不到。要不要做评估、什么时候做，属于移植团队判断——这一句需要问你的医生。',
        items: [
          { id: 'A-t1', item: '诊断与手术记录（出院小结）', status: '已有', where: '家里文件袋 / 手机相册', noteRaw: '2026-09 出院小结' },
          { id: 'A-t2', item: '历次化验报告（按日期排序）', status: '已有', where: '本台化验列 + 纸质报告', noteRaw: '3 次' },
          { id: 'A-t3', item: '影像报告（超声等）', status: '待补', where: '—', noteRaw: '最近一次超声报告原件未归档' },
          { id: 'A-t4', item: '生长发育记录（体重/身长/喂养）', status: '已有', where: '本台生长与喂养页', noteRaw: '2 次测量 + 3 条喂养记录' },
          { id: 'A-t5', item: '疫苗接种记录', status: '待补', where: '接种门诊', noteRaw: '需去接种门诊补打记录单' }
        ]
      },
      meds: [
        { id: 'A-m1', nameRaw: '按处方抄录（药名以处方为准）', since: '2026-09-20', form: '口服', recordedAs: '以处方为准', purposeRaw: '处方适应症原文：按医生处方', prescriber: '演示医院小儿外科', status: '在用（医嘱）' },
        { id: 'A-m2', nameRaw: '脂溶性维生素（按处方）', since: '2026-09-20', form: '口服', recordedAs: '以处方为准', purposeRaw: '处方适应症原文：按医生处方', prescriber: '演示医院小儿外科', status: '在用（医嘱）' }
      ],
      visitPrep: {
        nextDate: '2026-12-03',
        dept: '小儿外科随访门诊',
        bring: ['出院小结原件', '最近 3 次化验报告', '大便颜色记录（含照片）', '生长记录（体重/身长）', '正在吃的药盒或处方'],
        questions: ['这次要不要复查超声？', '配方与 MCT 补充按现在的量继续吗？', '疫苗接种能不能按普通程序走？'],
        lastVisit: { date: '2026-10-14', summaryRaw: '门诊记录原文摘录：精神好，进食可，嘱按期复查。（原文以病历为准，本台只抄录）' }
      }
    },

    {
      id: 'B',
      name: '小舟',
      nameNote: '化名',
      sex: '男',
      ageLabel: '6 岁 7 个月',
      bornDate: '2020-04-20',
      dxDate: '2020-05-05',
      kasaiDate: '2020-05-08',
      hospital: '演示医院（小儿外科 / 儿童肝病联合门诊）',
      stageNow: 'Kasai 术后 6 年 6 个月（长期随访）',
      nextVisit: { date: '2026-12-10', dept: '儿童肝病联合门诊', item: '半年一次联合随访' },
      stool: [
        { id: 'B-s1', date: '2026-06-12', level: 5, photo: '无', noteRaw: '日常', by: '妈妈' },
        { id: 'B-s2', date: '2026-08-14', level: 4, photo: '有（本机相册，未上传）', noteRaw: '夏天腹泻那几天', by: '爸爸' },
        { id: 'B-s3', date: '2026-10-09', level: 5, photo: '无', noteRaw: '日常', by: '妈妈' },
        { id: 'B-s4', date: '2026-11-20', level: 5, photo: '无', noteRaw: '日常', by: '奶奶' }
      ],
      labs: [
        { id: 'B-l1', date: '2026-01-15', tbil: 34.2, dbil: 18.9, tba: 28.4, ggt: 186, alt: 42, ast: 55, lab: '演示医院检验科', unitNote: 'μmol/L（原报告单位）', method: '酶法' },
        { id: 'B-l2', date: '2026-03-19', tbil: 31.6, dbil: 16.4, tba: 24.1, ggt: 172, alt: 38, ast: 49, lab: '演示医院检验科', unitNote: 'μmol/L（原报告单位）', method: '酶法' },
        { id: 'B-l3', date: '2026-05-21', tbil: 29.8, dbil: 15.1, tba: 22.6, ggt: 160, alt: 36, ast: 47, lab: '演示医院检验科', unitNote: 'μmol/L（原报告单位）', method: '酶法' },
        { id: 'B-l4', date: '2026-07-16', tbil: 41.5, dbil: 22.8, tba: 33.9, ggt: 204, alt: 61, ast: 78, lab: '演示医院检验科', unitNote: 'μmol/L（原报告单位）', method: '酶法' },
        { id: 'B-l5', date: '2026-09-17', tbil: 27.3, dbil: 13.6, tba: 19.8, ggt: 148, alt: 33, ast: 44, lab: '演示医院检验科', unitNote: 'μmol/L（原报告单位）', method: '酶法' },
        { id: 'B-l6', date: '2026-11-19', tbil: 25.9, dbil: 12.4, tba: 18.2, ggt: 141, alt: 31, ast: 42, lab: '演示医院检验科', unitNote: 'μmol/L（原报告单位）', method: '酶法' }
      ],
      growth: {
        measures: [
          { id: 'B-g1', date: '2025-11-20', weight: 17.2, height: 106.5, heightMode: '站位身高', scale: '门诊身高计' },
          { id: 'B-g2', date: '2026-01-15', weight: 17.6, height: 107.4, heightMode: '站位身高', scale: '门诊身高计' },
          { id: 'B-g3', date: '2026-03-19', weight: 18.1, height: 108.6, heightMode: '站位身高', scale: '门诊身高计' },
          { id: 'B-g4', date: '2026-05-21', weight: 18.6, height: 109.8, heightMode: '站位身高', scale: '门诊身高计' },
          { id: 'B-g5', date: '2026-07-16', weight: 19.1, height: 111.2, heightMode: '站位身高', scale: '门诊身高计' },
          { id: 'B-g6', date: '2026-09-17', weight: 19.6, height: 112.4, heightMode: '站位身高', scale: '门诊身高计' },
          { id: 'B-g7', date: '2026-11-19', weight: 20.0, height: 113.1, heightMode: '站位身高', scale: '门诊身高计' },
          { id: 'B-g8', date: '2026-11-19', weight: 20.0, height: 114.6, heightMode: '卧位身长', scale: '家里床旁量板' }
        ],
        nutrition: [
          { id: 'B-n1', date: '2026-01-15', feeding: '普通饮食 + 配方补充', fortify: '不强化', mct: '无', vitamins: '脂溶性维生素（按处方）', mealMinutes: 25, vomit: '无记录' },
          { id: 'B-n2', date: '2026-03-19', feeding: '普通饮食', fortify: '不强化', mct: '无', vitamins: '脂溶性维生素（按处方）', mealMinutes: 22, vomit: '无记录' },
          { id: 'B-n3', date: '2026-05-21', feeding: '普通饮食', fortify: '不强化', mct: '无', vitamins: '脂溶性维生素（按处方）', mealMinutes: 24, vomit: '无记录' },
          { id: 'B-n4', date: '2026-09-17', feeding: '普通饮食', fortify: '不强化', mct: '无', vitamins: '暂停（按门诊说明）', mealMinutes: 26, vomit: '无记录' },
          { id: 'B-n5', date: '2026-11-19', feeding: '普通饮食 + 配方补充', fortify: '不强化', mct: '无', vitamins: '脂溶性维生素（按处方）', mealMinutes: 28, vomit: '无记录' }
        ]
      },
      followups: [
        { id: 'B-f1', label: '半年一次联合随访（门诊 + 化验 + 超声）', dueDate: '2026-05-21', kind: '门诊 + 化验 + 超声', place: '儿童肝病联合门诊', status: 'done', doneDate: '2026-05-21', noteRaw: '门诊记录原文摘录：按期随访，饮食同前（原文以病历为准）' },
        { id: 'B-f2', label: '暑假前加做一次化验', dueDate: '2026-07-16', kind: '化验', place: '演示医院检验科', status: 'done', doneDate: '2026-07-16', noteRaw: '报告原文摘录：总胆红素 41.5 μmol/L（原报告单位）' },
        { id: 'B-f3', label: '秋季联合随访', dueDate: '2026-09-17', kind: '门诊 + 化验', place: '儿童肝病联合门诊', status: 'done', doneDate: '2026-09-17', noteRaw: '门诊记录原文摘录：维生素暂停（按门诊说明）' },
        { id: 'B-f4', label: '半年一次联合随访', dueDate: '2026-12-10', kind: '门诊 + 化验 + 超声', place: '儿童肝病联合门诊', status: 'todo', doneDate: '', noteRaw: '待去；本台只提醒日期' },
        { id: 'B-f5', label: '生长与营养评估', dueDate: '2026-12-10', kind: '生长', place: '营养门诊', status: 'todo', doneDate: '', noteRaw: '同日' },
        { id: 'B-f6', label: '眼科/骨密度等联合评估（按团队安排）', dueDate: '2027-03-01', kind: '咨询', place: '儿童肝病联合门诊', status: 'todo', doneDate: '', noteRaw: '具体项目由团队决定，本台不列检查清单' },
        { id: 'B-f7', label: '疫苗接种咨询（入学）', dueDate: '2026-08-20', kind: '咨询', place: '儿保科', status: 'done', doneDate: '2026-08-20', noteRaw: '咨询记录原文摘录：按接种门诊意见（原文以病历为准）' }
      ],
      transplant: {
        note: '这份清单只做**材料归集**：把要带的材料放在一处，避免临时找不到。要不要做评估、什么时候做，属于移植团队判断——这一句需要问你的医生。',
        items: [
          { id: 'B-t1', item: '诊断与手术记录（出院小结 + 手术记录）', status: '已有', where: '家里文件袋', noteRaw: '2020-05 手术记录' },
          { id: 'B-t2', item: '历次化验报告（按日期排序）', status: '已有', where: '本台化验列 + 纸质报告盒', noteRaw: '6 次（2026 年）' },
          { id: 'B-t3', item: '影像报告（超声/内镜等）', status: '已有', where: '演示医院影像科取片', noteRaw: '2026-09 超声' },
          { id: 'B-t4', item: '生长发育记录（身高体重曲线）', status: '已有', where: '本台生长与喂养页', noteRaw: '8 次测量' },
          { id: 'B-t5', item: '住院与手术史清单（含胆管炎住院）', status: '待补', where: '—', noteRaw: '2026-10 那次住院的出院小结未归档' },
          { id: 'B-t6', item: '医保/救助与监护人材料', status: '待补', where: '当地医保经办', noteRaw: '政策口径以当地为准，本台不代办' }
        ]
      },
      meds: [
        { id: 'B-m1', nameRaw: '按处方抄录（药名以处方为准）', since: '2026-09-17', form: '口服', recordedAs: '以处方为准', purposeRaw: '处方适应症原文：按医生处方', prescriber: '儿童肝病联合门诊', status: '在用（医嘱）' },
        { id: 'B-m2', nameRaw: '脂溶性维生素（按处方）', since: '2026-11-19', form: '口服', recordedAs: '以处方为准', purposeRaw: '处方适应症原文：按医生处方', prescriber: '儿童肝病联合门诊', status: '在用（医嘱）' },
        { id: 'B-m3', nameRaw: '既往住院期间用药（按出院小结抄录）', since: '2026-10-02', form: '静脉/口服（以小结为准）', recordedAs: '以处方为准', purposeRaw: '出院小结原文：按小结记录', prescriber: '演示医院小儿外科', status: '已停（按医嘱）' }
      ],
      visitPrep: {
        nextDate: '2026-12-10',
        dept: '儿童肝病联合门诊',
        bring: ['出院小结与手术记录', '最近 6 次化验报告', '2026-09 超声报告', '生长记录（身高体重）', '正在吃的药盒或处方', '大便颜色记录'],
        questions: ['这次要不要加做超声？', '维生素是按现在这样继续吗？', '入学后的体育课要注意什么（这个问题想请医生给口径）？'],
        lastVisit: { date: '2026-09-17', summaryRaw: '门诊记录原文摘录：按期随访，维生素暂停（按门诊说明）。（原文以病历为准，本台只抄录）' }
      }
    }
  ],

  /* ---------- 事件泳道（一图秀的治疗/就诊层，与数据层分开画） ---------- */
  events: {
    A: [
      { id: 'A-e1', date: '2026-09-12', lane: 'surgery', label: 'Kasai 手术', kind: '手术' },
      { id: 'A-e2', date: '2026-09-19', lane: 'visit', label: '出院', kind: '住院' },
      { id: 'A-e3', date: '2026-10-14', lane: 'visit', label: '术后 1 个月复查', kind: '门诊' },
      { id: 'A-e4', date: '2026-11-18', lane: 'exam', label: '生化复查', kind: '化验' }
    ],
    B: [
      { id: 'B-e1', date: '2020-05-08', lane: 'surgery', label: 'Kasai 手术', kind: '手术' },
      { id: 'B-e2', date: '2026-05-21', lane: 'visit', label: '联合随访', kind: '门诊' },
      { id: 'B-e3', date: '2026-07-16', lane: 'exam', label: '加做化验', kind: '化验' },
      { id: 'B-e4', date: '2026-10-02', lane: 'visit', label: '胆管炎住院', kind: '住院' },
      { id: 'B-e5', date: '2026-11-19', lane: 'exam', label: '联合随访化验', kind: '化验' }
    ]
  }
}

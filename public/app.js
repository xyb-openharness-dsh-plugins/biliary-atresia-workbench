/* 小胆宝 BaPal · 先天性胆道闭锁（Biliary Atresia，BA · 罕见病 R3 #16）家长代记工作台前端核心
 * 严格遵守：
 *  1. 仅使用 style.css / primer.css / page-view.css 已定义类（未定义 CSS 类 = 0）；
 *  2. 9 大随访指标分组（28 项）+ 3D 翻转卡 + 5 刻度一图秀（padR=168 右侧非重叠末端标签 + 3 泳道 + 离散散点 chartMode:'dots' 不连线）；
 *  3. 婴儿大便比色卡 1–7 号表达面与退黄生化指标面（TBIL/DBIL/sBA/GGT）两列并置，零因果推断、零移植指征或剂量建议；
 *  4. 顶部与底部 add-treatment 按钮 + <dialog> 落库 SQLite；
 *  5. 临床研究走 window.TRIAL_MATCH；私密记录走三出口隔离。
 */
;(function () {
  'use strict'

  var APP_INFO = { version: '__VERSION_DISPLAY__', build: '__BUILD_DATE__' }
  var THEMES = ['healing-paper', 'clinical-sage', 'dawn-clarity', 'night-paper']

  var NAV_ITEMS = [
    { key: 'dashboard', label: '看板', sub: '比色卡与退黄生化并置', subs: [{ key: 'overview', label: '全景并置与比色卡预警' }, { key: 'alerts', label: '胆管炎红旗与复诊提醒' }] },
    { key: 'metrics', label: '指标', sub: '9大分组与3D翻转卡', subs: [{ key: 'cards', label: '9组指标卡（点击翻转）' }, { key: 'table', label: '全部测量明细' }] },
    { key: 'timeline', label: '一图秀', sub: '退黄曲线与离散散点', subs: [{ key: 'chart', label: '多指标一图秀' }, { key: 'discrete', label: '离散分级轨（比色卡/胆管炎/曲张）' }] },
    { key: 'treatment', label: '便色与Kasai/胆管炎', sub: '比色卡·手术·防胆管炎', subs: [{ key: 'stool_jaundice', label: '大便比色卡与退黄并置台账' }, { key: 'kasai_periop', label: 'Kasai 手术日龄与围术期原话' }, { key: 'cholangitis_proph', label: '胆管炎红旗与激素/抗生素历程' }] },
    { key: 'care', label: '门脉/PELD与生长', sub: '脾亢·清单归集·MCT营养', subs: [{ key: 'portal_htn', label: '门脉高压/脾亢与静脉曲张筛查' }, { key: 'peld_transplant', label: 'PELD客观要素与移植材料归集' }, { key: 'growth_nutrition', label: 'MCT营养与生长Z-score（拆组）' }] },
    { key: 'trials', label: '临床研究', sub: 'BA 临床研究粗筛', subs: [{ key: 'match', label: '临床研究粗筛对照' }, { key: 'saved', label: '已收藏待问' }] },
    { key: 'records', label: '资料与报告', sub: '小结·生化·超声·解析', subs: [{ key: 'docs', label: '报告与原件' }, { key: 'meds', label: '照处方抄录药物' }, { key: 'hospitals', label: '就诊医院与随访团队' }, { key: 'import', label: '本机文本抽取' }] },
    { key: 'visits', label: '复诊与私密', sub: '随访节点与私密隔离区', subs: [{ key: 'prep', label: '术后随访节点与待问清单' }, { key: 'feelings', label: '家长私密感受（三出口隔离）' }] }
  ]

  var state = {
    profileId: 'profile-a',
    page: 'dashboard',
    sub: {
      dashboard: 'overview',
      metrics: 'cards',
      timeline: 'chart',
      treatment: 'stool_jaundice',
      care: 'portal_htn',
      trials: 'match',
      records: 'docs',
      visits: 'prep'
    },
    sel: ['INFANT_STOOL_CARD_GRADE', 'TBIL', 'CHOLANGITIS_FLARE_GRADE', 'PORTAL_VARICES_RISK_GRADE'],
    range: 'all',
    showEpisodes: true,
    pinnedPoint: null,
    flipped: {},
    themeIdx: 0,
    largeFont: false,
    trialPrefs: { type: 'all', region: 'all', subtype: 'all', keyword: '' },
    trialRecords: null,
    trialSnapshotTotal: 6,
    lastImportCandidates: []
  }

  function $(sel, root) { return (root || document).querySelector(sel) }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)) }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;')
  }

  function data() { return window.DEMO_DATA || { TODAY: '2026-11-28', STOOL_PALETTE: [], METRIC_DEFS: [], METRIC_GROUPS: [], TRIAL_SAMPLES: [], profiles: [] } }

  function currentProfile() {
    var ps = data().profiles || []
    for (var i = 0; i < ps.length; i++) if (ps[i].id === state.profileId) return ps[i]
    return ps[0] || { id: 'empty', name: '未建档', labs: [], treatments: [] }
  }

  function metricDefs() { return data().METRIC_DEFS || [] }
  function metricGroups() { return data().METRIC_GROUPS || [] }
  function stoolPalette() {
    return data().STOOL_PALETTE || [
      { num: 1, label: '1号 陶土白', swatch: '#f3efe6', group: '1–3号 预警区' },
      { num: 2, label: '2号 灰白', swatch: '#e5e0d4', group: '1–3号 预警区' },
      { num: 3, label: '3号 浅米白', swatch: '#efe2ba', group: '1–3号 预警区' },
      { num: 4, label: '4号 淡黄', swatch: '#f2d68a', group: '4–7号 胆汁便' },
      { num: 5, label: '5号 亮黄', swatch: '#edc24d', group: '4–7号 胆汁便' },
      { num: 6, label: '6号 金黄', swatch: '#d99e26', group: '4–7号 胆汁便' },
      { num: 7, label: '7号 黄绿', swatch: '#7c8f32', group: '4–7号 胆汁便' }
    ]
  }
  function defOf(key) {
    var ds = metricDefs()
    for (var i = 0; i < ds.length; i++) if (ds[i].key === key) return ds[i]
    return null
  }

  function filterPublicRecords(rows) {
    return (Array.isArray(rows) ? rows : []).filter(function (r) { return r && !r.private && !r.is_private })
  }

  function countPrivateRecords(prof) {
    if (!prof) return 0
    var buckets = [prof.feelings, prof.labs, prof.stoolColorLogs, prof.cholangitisEpisodes, prof.portalHypertensionScreens, prof.peldTransplantChecklists, prof.growthNutritionLogs, prof.visitPrep, prof.reports, prof.docs, prof.meds]
    var n = 0
    for (var i = 0; i < buckets.length; i++) {
      var arr = buckets[i] || []
      for (var j = 0; j < arr.length; j++) if (arr[j] && (arr[j].private || arr[j].is_private)) n++
    }
    return n
  }

  function dayDiff(fromIso, toIso) {
    if (!fromIso || !toIso) return null
    var a = Date.parse(fromIso + 'T00:00:00'), b = Date.parse(toIso + 'T00:00:00')
    if (!isFinite(a) || !isFinite(b)) return null
    return Math.round((b - a) / 86400000)
  }

  function fmtNum(v, dec) {
    if (v == null || !isFinite(Number(v))) return '—'
    var n = Number(v)
    return dec != null ? n.toFixed(dec) : String(n)
  }

  function isDiscrete(def) {
    return Boolean(def && (def.discrete || def.chartMode === 'dots' || def.chartMode === 'discrete_node'))
  }

  function shortTitleOf(def) {
    if (!def) return ''
    return def.shortTitle || def.title
  }

  function rangeCutoff(rangeKey) {
    var today = data().TODAY || '2026-11-28'
    var ms = Date.parse(today + 'T00:00:00')
    if (rangeKey === '3m') return ms - 92 * 86400000
    if (rangeKey === '6m') return ms - 183 * 86400000
    if (rangeKey === '1y') return ms - 366 * 86400000
    return 0
  }

  function labsFor(prof, key, rangeKey) {
    var cut = rangeCutoff(rangeKey || 'all')
    return filterPublicRecords(prof.labs).filter(function (l) {
      if (l.metricKey !== key || l.value == null || !isFinite(Number(l.value))) return false
      if (!cut || !l.date) return true
      return Date.parse(l.date + 'T00:00:00') >= cut
    }).sort(function (a, b) { return String(a.date || '').localeCompare(String(b.date || '')) })
  }

  function smoothPath(pts) {
    if (!pts.length) return ''
    if (pts.length === 1) return 'M' + pts[0].x.toFixed(1) + ',' + pts[0].y.toFixed(1)
    var d = 'M' + pts[0].x.toFixed(1) + ',' + pts[0].y.toFixed(1)
    for (var i = 1; i < pts.length; i++) {
      var prev = pts[i - 1], cur = pts[i]
      var mx = ((prev.x + cur.x) / 2).toFixed(1)
      d += ' C' + mx + ',' + prev.y.toFixed(1) + ' ' + mx + ',' + cur.y.toFixed(1) + ' ' + cur.x.toFixed(1) + ',' + cur.y.toFixed(1)
    }
    return d
  }

  function swimColor(kind) {
    var map = {
      steroid_taper: '#b7791f',
      antibiotic_prophylaxis: '#c53030',
      udca_choleretic: '#22664e',
      mct_high_calorie: '#2b6cb0',
      vitamin_adek: '#6b4c9a',
      cholangitis_iv: '#9b2c2c'
    }
    return map[kind] || '#4a6078'
  }

  function courseKindLabel(kind) {
    var map = {
      steroid_taper: 'Kasai 术后激素阶梯方案（照医嘱抄录）',
      antibiotic_prophylaxis: '术后预防性抗生素（防胆管炎）',
      udca_choleretic: '熊去氧胆酸利胆支持（照处方抄录）',
      mct_high_calorie: '高 MCT 特殊配方/热量强化喂养',
      vitamin_adek: '脂溶性维生素 A / D / E / K 补充',
      cholangitis_iv: '胆管炎住院抗感染事件',
      other: '其他术后随访干预'
    }
    return map[kind] || kind || '随访干预记录'
  }

  function showToast(msg) {
    var el = $('#toast')
    if (!el) return
    el.textContent = msg
    el.classList.add('show')
    clearTimeout(showToast._t)
    showToast._t = setTimeout(function () { el.classList.remove('show') }, 2600)
  }

  function postDraftToAgent(prompt) {
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'biliary-atresia:agent-draft', prompt: prompt }, window.location.origin)
      showToast('已将脱敏复诊草稿发送到右侧 AI 会话（只填不自动发送）')
      return
    }
    var pane = $('#agent-pane'), inp = $('#agent-input')
    if (pane) pane.classList.remove('collapsed')
    if (inp) { inp.value = prompt; inp.focus() }
    showToast('脱敏草稿已填入 AI 演示坞输入框（不含私密记录）')
  }

  function buildVisitDraft(prof) {
    var kr = prof.kasaiRecord || {}
    var lines = [
      '【小胆宝 BaPal · 先天性胆道闭锁（BA）家长代记复诊客观摘要（已排除全部私密记录）】',
      '患儿：' + prof.name + ' ｜ 档案标签：' + (prof.tag || '—'),
      'Kasai 手术日期：' + (kr.kasaiDate || prof.anchorDate || '未登记') + (kr.kasaiAgeDays != null ? '（生后第 ' + kr.kasaiAgeDays + ' 天）' : ''),
      '最新核心随访指标（大便比色卡表达面与退黄/门脉化验面并列）：'
    ]
    var keys = ['INFANT_STOOL_CARD_GRADE', 'TBIL', 'DBIL', 'SBA', 'GGT', 'CHOLANGITIS_FLARE_GRADE', 'ALT', 'AST', 'ALBUMIN', 'PORTAL_VARICES_RISK_GRADE', 'PLATELET_COUNT', 'SPLEEN_BELOW_RIB_CM', 'INR_COAG', 'PELD_RAW_RECORD', 'WEIGHT_KG', 'HEIGHT_CM', 'HAZ_ZSCORE', 'WAZ_ZSCORE']
    for (var i = 0; i < keys.length; i++) {
      var d = defOf(keys[i])
      var rows = labsFor(prof, keys[i], 'all')
      var last = rows[rows.length - 1]
      if (d && last) lines.push('- ' + shortTitleOf(d) + '：' + fmtNum(last.value, d.decimals) + ' ' + d.unit + '（' + last.date + '）')
    }
    var openQ = filterPublicRecords(prof.visitPrep).filter(function (v) { return !v.answeredOn })
    if (openQ.length) {
      lines.push('家长待问小儿外科/儿童肝病科医生问题与随访节点：')
      openQ.forEach(function (q, idx) { lines.push((idx + 1) + '. ' + q.content) })
    }
    lines.push('请帮我整理为简洁、有条理的小儿外科/儿童肝病科复诊沟通用语（只并列事实，不做因果推断、不给用药加减量或移植指征建议）。')
    return lines.join('\n')
  }

  function badgeForMetric(def, latest) {
    if (!latest) return '<span class="tag">暂无记录</span>'
    var v = Number(latest.value)
    if (def.key === 'INFANT_STOOL_CARD_GRADE') return v >= 4 ? '<span class="tag ok">' + v + ' 号 · 黄色胆汁便</span>' : '<span class="tag warn">' + v + ' 号 · 1–3号预警区</span>'
    if (def.key === 'CHOLANGITIS_FLARE_GRADE') return v === 0 ? '<span class="tag ok">0 级 · 无红旗事件</span>' : '<span class="tag warn">' + v + ' 级 · 胆管炎观察</span>'
    if (def.key === 'PORTAL_VARICES_RISK_GRADE') return v === 0 ? '<span class="tag ok">0 级 · 脾不大PLT常</span>' : '<span class="tag warn">' + v + ' 级 · 脾亢/曲张随访</span>'
    if (def.key === 'TBIL' || def.key === 'DBIL' || def.key === 'SBA') return '<span class="tag">' + fmtNum(v, 1) + ' μmol/L</span>'
    if (def.key === 'GGT' || def.key === 'ALT' || def.key === 'AST') return '<span class="tag">' + fmtNum(v, 0) + ' U/L</span>'
    if (def.key === 'PLATELET_COUNT') return v >= 150 ? '<span class="tag ok">' + fmtNum(v, 0) + ' ×10⁹/L</span>' : '<span class="tag warn">' + fmtNum(v, 0) + ' ×10⁹/L</span>'
    if (def.key === 'PELD_RAW_RECORD') return '<span class="tag">病历抄录 ' + fmtNum(v, 0) + ' 分</span>'
    if (def.key === 'HAZ_ZSCORE' || def.key === 'WAZ_ZSCORE') return '<span class="tag">' + fmtNum(v, 2) + ' SD</span>'
    if (def.key === 'MED_ADHERENCE_PCT') return v >= 95 ? '<span class="tag ok">' + fmtNum(v, 0) + '% 执行</span>' : '<span class="tag">' + fmtNum(v, 0) + '%</span>'
    return '<span class="tag">已记录</span>'
  }

  function metricCardHtml(prof, def) {
    var rows = labsFor(prof, def.key, 'all')
    var latest = rows[rows.length - 1]
    var prev = rows.length > 1 ? rows[rows.length - 2] : null
    var flipped = Boolean(state.flipped[def.key])
    var valText = latest ? fmtNum(latest.value, def.decimals) : '—'
    var deltaText = '仅 1 条记录'
    if (latest && prev && isFinite(latest.value) && isFinite(prev.value)) {
      var diff = Number(latest.value) - Number(prev.value)
      if (def.changeMode === 'pct' && Number(prev.value) !== 0) {
        var pct = (diff / Math.abs(Number(prev.value))) * 100
        deltaText = (diff >= 0 ? '+' : '') + pct.toFixed(1) + '% 较前次'
      } else {
        deltaText = (diff >= 0 ? '+' : '') + fmtNum(diff, def.decimals) + ' ' + def.unit + ' 较前次'
      }
    } else if (!latest) {
      deltaText = '暂无记录'
    }

    var spark = ''
    if (rows.length >= 2 && !isDiscrete(def)) {
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = Math.min.apply(null, vals), maxV = Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r, i) {
        return { x: 8 + (i / (rows.length - 1)) * 164, y: 34 - ((Number(r.value) - minV) / span) * 26 }
      })
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true"><path d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.2" pathLength="1"/></svg>'
    } else if (rows.length >= 1) {
      var dots = rows.map(function (r, i) {
        var x = rows.length === 1 ? 90 : 14 + (i / (rows.length - 1)) * 152
        return '<circle cx="' + x.toFixed(1) + '" cy="20" r="4.5" fill="' + esc(def.color) + '"/>'
      }).join('')
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true">' + dots + '</svg>'
    }

    var histHtml = rows.slice(-4).reverse().map(function (r) {
      return '<li><span>' + esc(r.date) + '</span><b>' + fmtNum(r.value, def.decimals) + ' ' + esc(def.unit) + '</b></li>'
    }).join('') || '<li class="muted">暂无历史测量</li>'

    return '<div class="flip-card' + (flipped ? ' flipped' : '') + '" data-flip="' + esc(def.key) + '">' +
      '<div class="flip-inner">' +
        '<div class="flip-face flip-front">' +
          '<div class="fc-head"><span class="fc-title">' + esc(shortTitleOf(def)) + '</span>' + badgeForMetric(def, latest) + '</div>' +
          '<div class="fc-val"><strong style="color:' + esc(def.color) + '">' + esc(valText) + '</strong><span>' + esc(def.unit) + '</span></div>' +
          spark +
          '<div class="fc-foot"><span>' + esc(deltaText) + '</span><span class="fc-hint">点击翻转看明细 ↻</span></div>' +
        '</div>' +
        '<div class="flip-face flip-back">' +
          '<div class="fc-head"><strong>' + esc(def.title) + '</strong><span class="fc-hint">↻ 返回</span></div>' +
          '<p class="fc-ref">' + esc(def.refText || def.note || '') + '</p>' +
          '<ul class="fc-hist">' + histHtml + '</ul>' +
        '</div>' +
      '</div>' +
    '</div>'
  }

  function renderDashboard(prof, sub) {
    var today = data().TODAY || '2026-11-28'
    var days = dayDiff(prof.anchorDate, today)
    var privCount = countPrivateRecords(prof)
    var kr = prof.kasaiRecord || {}
    var stool = labsFor(prof, 'INFANT_STOOL_CARD_GRADE', 'all').pop()
    var tbil = labsFor(prof, 'TBIL', 'all').pop()
    var dbil = labsFor(prof, 'DBIL', 'all').pop()
    var flare = labsFor(prof, 'CHOLANGITIS_FLARE_GRADE', 'all').pop()
    var plt = labsFor(prof, 'PLATELET_COUNT', 'all').pop()
    var varices = labsFor(prof, 'PORTAL_VARICES_RISK_GRADE', 'all').pop()
    var curStoolNum = stool ? Math.round(Number(stool.value)) : null

    if (sub === 'alerts') {
      var openPrep = filterPublicRecords(prof.visitPrep).filter(function (v) { return !v.answeredOn })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>术后胆管炎急诊红旗与随访节点提醒（本台无任何综合总评）</h2><p>表达面（大便比色卡与体温观察）与指标面（TBIL/DBIL/CRP）并列呈现，不写因果推断</p></div>' +
        '<button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div>' +
        '<div class="grid-3">' +
          '<div class="stat-box"><span>表达面（大便比色卡 1–7 号）</span><strong>' + (stool ? fmtNum(stool.value, 0) + ' 号' : '—') + ' · 胆管炎红旗 ' + (flare ? fmtNum(flare.value, 0) + ' 级' : '—') + '</strong><small>1–3号陶土灰白便或体温 ≥38.0℃ 属出院急诊红旗</small></div>' +
          '<div class="stat-box"><span>指标面（Kasai 退黄生化）</span><strong>TBIL ' + (tbil ? fmtNum(tbil.value, 1) : '—') + ' · DBIL ' + (dbil ? fmtNum(dbil.value, 1) : '—') + ' μmol/L</strong><small>来自生化报告原文，照录检验机构与方法学</small></div>' +
          '<div class="stat-box"><span>门脉高压与血小板随访</span><strong>PLT ' + (plt ? fmtNum(plt.value, 0) + ' ×10⁹/L' : '—') + ' · 曲张 ' + (varices ? fmtNum(varices.value, 0) + ' 级' : '—') + '</strong><small>' + (kr.kasaiAgeDays != null ? 'Kasai 手术日龄：生后第 ' + kr.kasaiAgeDays + ' 天' : '手术档案已登记') + '</small></div>' +
        '</div>' +
        '<h3 class="sub-h3">术后随访节点与待问医生清单（' + openPrep.length + ' 条）</h3>' +
        '<ul class="list">' + (openPrep.map(function (q) {
          return '<li><div><strong>' + esc(q.content) + '</strong><small>关联记录：' + esc(q.sourceRef || '家长整理') + ' · ' + esc(q.addedOn || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无待问条目</li>') + '</ul>' +
      '</section>'
    }

    var paletteBar = '<div class="stool-card-bar">' + stoolPalette().map(function (s) {
      return '<div class="stool-swatch' + (curStoolNum === s.num ? ' active' : '') + '">' +
        '<i style="background:' + esc(s.swatch) + '"></i>' +
        '<b>' + esc(s.label) + '</b>' +
        '<small>' + esc(s.num <= 3 ? '预警区' : '胆汁便') + '</small>' +
      '</div>'
    }).join('') + '</div>'

    var dashKeys = (Array.isArray(prof.dashKeys) && prof.dashKeys.length) ? prof.dashKeys : ['INFANT_STOOL_CARD_GRADE', 'TBIL', 'CHOLANGITIS_FLARE_GRADE', 'PORTAL_VARICES_RISK_GRADE']
    var quickCards = dashKeys.map(function (k) {
      var d = defOf(k)
      return d ? metricCardHtml(prof, d) : ''
    }).join('')

    return '<section class="card hero-card">' +
      '<div class="hero-top">' +
        '<div>' +
          '<div class="hero-kicker">罕见病 R3 #16 先天性胆道闭锁（BA）· 家长代记本机优先工作台</div>' +
          '<h2 class="hero-title">' + esc(prof.name) + '</h2>' +
          '<p class="hero-sub">' + esc(prof.headline || prof.tag || '') + '</p>' +
        '</div>' +
        '<div class="hero-badges">' +
          '<span class="pill-info">' + esc(prof.anchorLabel || 'Kasai 随访起点') + '：' + (days != null ? '第 ' + days + ' 天' : '—') + '</span>' +
          (kr.kasaiAgeDays != null ? '<span class="pill-info">Kasai 手术日龄：生后 ' + kr.kasaiAgeDays + ' 天</span>' : '') +
          '<span class="pill-info">已隔离家长私密记录：' + privCount + ' 条</span>' +
        '</div>' +
      '</div>' +
      '<div class="grid-3">' +
        '<div class="stat-box"><span>表达面（婴儿大便比色卡 1–7 号）</span><strong>当前 ' + (stool ? fmtNum(stool.value, 0) + ' 号' : '—') + '（' + (curStoolNum && curStoolNum >= 4 ? '4–7号黄色胆汁便' : '1–3号预警区') + '）</strong><small>最近观察：' + (stool ? esc(stool.date) : '—') + ' · 与化验两列并置不写因果</small></div>' +
        '<div class="stat-box"><span>指标面（Kasai 术后退黄生化）</span><strong>TBIL ' + (tbil ? fmtNum(tbil.value, 1) : '—') + ' · DBIL ' + (dbil ? fmtNum(dbil.value, 1) : '—') + ' μmol/L</strong><small>最近报告：' + (tbil ? esc(tbil.date) : '—') + ' · 同机构同方法可比</small></div>' +
        '<div class="stat-box"><span>胆管炎与门脉高压随访</span><strong>胆管炎 ' + (flare ? fmtNum(flare.value, 0) + ' 级' : '—') + ' · 曲张 ' + (varices ? fmtNum(varices.value, 0) + ' 级' : '—') + '（PLT ' + (plt ? fmtNum(plt.value, 0) : '—') + '）</strong><small>只记录日期、超声/胃镜原文与材料归集</small></div>' +
      '</div>' +
      paletteBar +
      (prof.actionPlan ? '<div class="callout-plan"><strong>术后急诊红旗与门诊照护备忘（病历原话照录 · 发热 ≥38.0℃ 或 1–3 号陶土白便立即就医）</strong><p>' + esc(prof.actionPlan) + '</p></div>' : '') +
    '</section>' +
    '<section class="card">' +
      '<div class="card-head"><div><h2>核心随访状态卡（点击 3D 翻转看历史与说明）</h2><p>共覆盖 9 大 BA 家长代记随访分组（28 项指标）；进入「指标」页可查看全部 9 组</p></div>' +
      '<div class="toolbar"><button type="button" class="btn-ghost" data-action="go-page" data-to="metrics">查看全部 9 组指标</button><button type="button" class="btn-primary" data-action="add-lab">＋ 登记化验/观察值</button></div></div>' +
      '<div class="flip-grid">' + quickCards + '</div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="card-head"><div><h2>家长日常快捷入口</h2><p>记录一次大便比色卡、查看退黄一图秀、登记胆管炎/激素/营养事件或生成复诊整理草稿</p></div></div>' +
      '<div class="action-grid">' +
        '<button type="button" class="action-tile" data-action="add-stool"><strong>＋ 记一次大便比色卡（1–7 号）</strong><span>对照 1–7 号色卡记录色号、排便次数与本机照片归档状态</span></button>' +
        '<button type="button" class="action-tile" data-action="go-page" data-to="timeline"><strong>打开退黄与便色多指标一图秀</strong><span>5 刻度时间轴 + 3 泳道（激素/抗生素/MCT）+ 3 项离散散点</span></button>' +
        '<button type="button" class="action-tile" data-action="go-page" data-to="care"><strong>查看门脉高压、PELD 要素与移植材料清单</strong><span>脾脏肋下/PLT/胃镜独立轨道 + 移植准备材料（已有/待补只归集）</span></button>' +
        '<button type="button" class="action-tile" data-action="draft-visit"><strong>生成复诊前一页整理草稿</strong><span>脱敏客观记录一键填入 AI 面板，家长私密感受严格不进入上下文</span></button>' +
      '</div>' +
    '</section>'
  }

  function renderMetrics(prof, sub) {
    var defs = metricDefs()
    var groups = metricGroups()
    if (sub === 'table') {
      var rows = filterPublicRecords(prof.labs).slice().sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')) })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>全部公开测量与家长观察明细（' + rows.length + ' 条）</h2><p>按日期倒序展示，可核对检测机构、测量方式（卧位身长/站位身高）与方法学</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-lab">＋ 登记新测量</button></div>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>日期</th><th>指标</th><th>数值</th><th>随访阶段</th><th>方法/来源</th><th>备注</th></tr></thead><tbody>' +
        (rows.map(function (r) {
          var d = defOf(r.metricKey)
          return '<tr><td>' + esc(r.date || '—') + '</td><td><strong>' + esc(d ? shortTitleOf(d) : r.metricKey) + '</strong></td><td>' + fmtNum(r.value, d ? d.decimals : 1) + ' ' + esc(r.unit || (d ? d.unit : '')) + '</td><td>' + esc(r.carePhase || '—') + '</td><td>' + esc((r.method || '') + (r.org ? ' · ' + r.org : '')) + '</td><td>' + esc(r.note || '—') + '</td></tr>'
        }).join('') || '<tr><td colspan="6" class="muted">暂无测量记录</td></tr>') +
        '</tbody></table></div>' +
      '</section>'
    }

    var groupBlocks = groups.map(function (g) {
      var gDefs = defs.filter(function (d) { return d.category === g.key })
      if (!gDefs.length) return ''
      return '<section class="card">' +
        '<div class="card-head"><div><h2>' + esc(g.title) + '</h2><p>点击卡片任意位置 3D 翻转查看指标说明与近 4 次历史记录</p></div>' +
        '<button type="button" class="btn-ghost" data-action="add-lab" data-cat="' + esc(g.key) + '">＋ 登记本组指标</button></div>' +
        '<div class="flip-grid">' + gDefs.map(function (d) { return metricCardHtml(prof, d) }).join('') + '</div>' +
      '</section>'
    }).join('')

    return groupBlocks || '<section class="card"><p class="muted">未加载指标分组定义</p></section>'
  }

  function renderTimeline(prof, sub) {
    var defs = metricDefs()
    if (sub === 'discrete') {
      var discDefs = defs.filter(isDiscrete)
      return discDefs.map(function (d) {
        var rows = labsFor(prof, d.key, 'all')
        return '<section class="card">' +
          '<div class="card-head"><div><h2>' + esc(d.title) + '（离散散点轨 · 不连续插值）</h2><p>' + esc(d.refText || d.note || '') + '</p></div></div>' +
          '<ul class="list">' + (rows.map(function (r) {
            return '<li><div><strong>' + esc(r.date) + ' · ' + fmtNum(r.value, 0) + ' ' + esc(d.unit) + '</strong> ' + badgeForMetric(d, r) + '<small>' + esc(r.carePhase || '') + (r.note ? ' · ' + r.note : '') + (r.org ? ' · ' + r.org : '') + '</small></div></li>'
          }).join('') || '<li class="muted">暂无该离散分级记录</li>') + '</ul>' +
        '</section>'
      }).join('')
    }

    var series = state.sel.map(function (k) {
      var d = defOf(k)
      return d ? { def: d, rows: labsFor(prof, k, state.range) } : null
    }).filter(Boolean)

    var allDates = []
    series.forEach(function (s) { s.rows.forEach(function (r) { if (r.date && allDates.indexOf(r.date) < 0) allDates.push(r.date) }) })
    if (state.showEpisodes) {
      ;(prof.treatments || []).forEach(function (t) {
        if (t.startDate && allDates.indexOf(t.startDate) < 0) allDates.push(t.startDate)
        if (t.endDate && allDates.indexOf(t.endDate) < 0) allDates.push(t.endDate)
      })
    }
    allDates.sort()
    if (!allDates.length) allDates = [data().TODAY || '2026-11-28']

    var tMin = Date.parse(allDates[0] + 'T00:00:00')
    var tMax = Date.parse(allDates[allDates.length - 1] + 'T00:00:00')
    var tSpan = Math.max(86400000, tMax - tMin)
    var trs = state.showEpisodes ? (prof.treatments || []) : []
    var laneCount = Math.max(3, trs.length)
    var padL = 46, padR = 168, padT = 20 + laneCount * 18, padB = 34
    var W = 840, H = 262 + padT
    var plotW = W - padL - padR
    var plotH = H - padT - padB

    function xOf(iso) {
      var t = Date.parse(iso + 'T00:00:00')
      if (!isFinite(t)) return padL
      return padL + ((t - tMin) / tSpan) * plotW
    }

    var swimHtml = ''
    if (state.showEpisodes) {
      swimHtml = '<g class="swimlanes">' + trs.map(function (t, idx) {
        var x1 = xOf(t.startDate)
        var x2 = t.endDate ? xOf(t.endDate) : (padL + plotW)
        var y = 14 + idx * 18
        var color = swimColor(t.courseKind)
        if (Math.abs(x2 - x1) < 6) {
          return '<polygon points="' + x1.toFixed(1) + ',' + (y - 5) + ' ' + (x1 + 5).toFixed(1) + ',' + y + ' ' + x1.toFixed(1) + ',' + (y + 5) + ' ' + (x1 - 5).toFixed(1) + ',' + y + '" fill="' + color + '"/>' +
            '<line x1="' + x1.toFixed(1) + '" y1="' + padT + '" x2="' + x1.toFixed(1) + '" y2="' + (H - padB) + '" stroke="' + color + '" stroke-dasharray="3,3" opacity="0.35"/>' +
            '<text x="' + (x1 + 8).toFixed(1) + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '">' + esc(t.title) + '</text>'
        }
        return '<rect x="' + x1.toFixed(1) + '" y="' + (y - 6) + '" width="' + Math.max(10, x2 - x1).toFixed(1) + '" height="12" rx="6" fill="' + color + '" opacity="0.20" stroke="' + color + '"/>' +
          '<text x="' + (x1 + 6).toFixed(1) + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '">' + esc(t.title) + '</text>'
      }).join('') + '</g>'
    }

    var gridHtml = [0, 0.25, 0.5, 0.75, 1].map(function (frac) {
      var y = padT + (1 - frac) * plotH
      return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#d5e5dc" stroke-dasharray="2,3"/>'
    }).join('')

    var endCandidates = []
    var curvesBody = series.map(function (s) {
      var def = s.def, rows = s.rows
      if (!rows.length) return ''
      var disc = isDiscrete(def)
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = disc ? (def.key === 'INFANT_STOOL_CARD_GRADE' ? 1 : 0) : Math.min.apply(null, vals)
      var maxV = disc ? (def.key === 'INFANT_STOOL_CARD_GRADE' ? 7 : 3) : Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r) {
        var norm = (Number(r.value) - minV) / span
        return { x: xOf(r.date), y: padT + (1 - norm) * plotH, row: r }
      })
      var pathEl = ''
      if (!disc && pts.length >= 2) {
        pathEl = '<path class="curve-path" data-metric="' + esc(def.key) + '" d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.5" pathLength="1"/>'
      }
      var dotsEl = pts.map(function (pt, idx) {
        var r = disc ? 6 : 4.5
        return '<circle class="chart-dot" cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="' + r + '" fill="' + esc(def.color) + '" stroke="#fff" stroke-width="1.5" data-pin-metric="' + esc(def.key) + '" data-pin-idx="' + idx + '"><title>' + esc(shortTitleOf(def) + ' ' + pt.row.date + ': ' + fmtNum(pt.row.value, def.decimals) + ' ' + def.unit) + '</title></circle>'
      }).join('')
      var lastPt = pts[pts.length - 1]
      if (lastPt) {
        endCandidates.push({
          x: W - padR + 8,
          y: Math.max(padT + 10, Math.min(H - padB - 6, lastPt.y)),
          color: def.color,
          text: shortTitleOf(def) + ' ' + fmtNum(lastPt.row.value, def.decimals) + def.unit
        })
      }
      return '<g data-series="' + esc(def.key) + '">' + pathEl + dotsEl + '</g>'
    }).join('')

    /* 右侧末端标签防重叠算法（最小间距 16px，padR=168 完整不裁切） */
    endCandidates.sort(function (a, b) { return a.y - b.y })
    for (var ei = 1; ei < endCandidates.length; ei++) {
      if (endCandidates[ei].y - endCandidates[ei - 1].y < 16) endCandidates[ei].y = endCandidates[ei - 1].y + 16
    }
    var maxEndY = H - padB - 4
    if (endCandidates.length && endCandidates[endCandidates.length - 1].y > maxEndY) {
      endCandidates[endCandidates.length - 1].y = maxEndY
      for (var ej = endCandidates.length - 2; ej >= 0; ej--) {
        if (endCandidates[ej + 1].y - endCandidates[ej].y < 16) endCandidates[ej].y = endCandidates[ej + 1].y - 16
      }
    }
    var endLabelsHtml = endCandidates.map(function (c) {
      return '<text x="' + c.x.toFixed(1) + '" y="' + c.y.toFixed(1) + '" font-size="10.5" font-weight="600" fill="' + esc(c.color) + '">' + esc(c.text) + '</text>'
    }).join('')

    /* 5 刻度 X 轴 */
    var tickFracs = [0, 0.25, 0.5, 0.75, 1]
    var axisHtml = tickFracs.map(function (f, i) {
      var ts = new Date(tMin + f * tSpan)
      var lbl = ts.getFullYear() + '.' + String(ts.getMonth() + 1).padStart(2, '0')
      var x = padL + f * plotW
      var anchor = i === 0 ? 'start' : (i === tickFracs.length - 1 ? 'end' : 'middle')
      return '<text x="' + x.toFixed(1) + '" y="' + (H - 10) + '" font-size="10.5" fill="#586f64" text-anchor="' + anchor + '">' + esc(lbl) + '</text>'
    }).join('')

    var legendHtml = '<div class="chart-legend">' + series.map(function (s) {
      var d = s.def, rs = s.rows
      if (!rs.length) return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(shortTitleOf(d)) + '</b><em>暂无记录</em></span>'
      var vs = rs.map(function (r) { return Number(r.value) })
      var last = rs[rs.length - 1]
      var lo = fmtNum(Math.min.apply(null, vs), d.decimals), hi = fmtNum(Math.max.apply(null, vs), d.decimals)
      return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(shortTitleOf(d)) + ' ' + esc(fmtNum(last.value, d.decimals)) + ' ' + esc(d.unit) + '</b><em>全期 ' + esc(lo) + '–' + esc(hi) + '（' + rs.length + '点' + (isDiscrete(d) ? ' · 离散散点' : '') + '）</em></span>'
    }).join('') + '</div>'

    var swimLegendHtml = (state.showEpisodes && (prof.treatments || []).length)
      ? '<div class="swim-legend">' + (prof.treatments || []).map(function (t) {
          return '<span><i style="background:' + swimColor(t.courseKind) + '"></i>' + esc(t.title) + '（' + esc(t.startDate || '') + (t.endDate ? ' 至 ' + esc(t.endDate) : ' 至今') + '）</span>'
        }).join('') + '</div>' : ''

    var checks = defs.map(function (d) {
      var checked = state.sel.indexOf(d.key) >= 0
      return '<label class="chk-pill' + (checked ? ' on' : '') + '">' +
        '<input type="checkbox" data-pick-metric="' + esc(d.key) + '"' + (checked ? ' checked' : '') + '>' +
        '<span class="dot" style="background:' + esc(d.color) + '"></span>' +
        '<span>' + esc(shortTitleOf(d)) + (isDiscrete(d) ? '（离散）' : '') + '</span>' +
      '</label>'
    }).join('')

    var pinBox = state.pinnedPoint
      ? '<div class="pin-box"><strong>已固定点位：' + esc(state.pinnedPoint.title) + '</strong> · ' + esc(state.pinnedPoint.date) + ' · <b>' + esc(state.pinnedPoint.value) + ' ' + esc(state.pinnedPoint.unit) + '</b>（' + esc(state.pinnedPoint.org || '门诊/家长代记') + '）<button type="button" class="btn-mini" data-action="go-page" data-to="records">查看原件</button></div>'
      : ''

    return '<section class="card">' +
      '<div class="card-head"><div><h2>Kasai 术后退黄、大便比色卡与胆管炎/门脉随访一图秀</h2><p>5 刻度时间轴 + 顶部 3 泳道术后激素/预防抗生素/MCT 历程；INFANT_STOOL_CARD_GRADE、CHOLANGITIS_FLARE_GRADE 与 PORTAL_VARICES_RISK_GRADE 严格以离散散点（dots）渲染不连折线</p></div>' +
      '<div class="toolbar">' +
        '<select id="chart-range" aria-label="时间窗">' +
          '<option value="all"' + (state.range === 'all' ? ' selected' : '') + '>全部时间</option>' +
          '<option value="1y"' + (state.range === '1y' ? ' selected' : '') + '>近 1 年</option>' +
          '<option value="6m"' + (state.range === '6m' ? ' selected' : '') + '>近 6 个月</option>' +
          '<option value="3m"' + (state.range === '3m' ? ' selected' : '') + '>近 3 个月</option>' +
        '</select>' +
        '<label class="chk-pill' + (state.showEpisodes ? ' on' : '') + '"><input type="checkbox" id="toggle-episodes"' + (state.showEpisodes ? ' checked' : '') + '><span>显示术后用药/MCT泳道</span></label>' +
      '</div></div>' +
      '<div class="metric-picker">' + checks + '</div>' +
      legendHtml +
      '<div class="chart-wrap"><svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="先天性胆道闭锁多指标一图秀">' +
        swimHtml + gridHtml + curvesBody + endLabelsHtml + axisHtml +
      '</svg></div>' +
      '<p class="chart-note">↑ 连续曲线按该指标全期范围独立归一化（0–100%），只呈现同一时间轴上同时发生了什么，不代表因果关系；离散分级仅绘制圆点</p>' +
      pinBox +
      swimLegendHtml +
    '</section>'
  }

  function renderTreatment(prof, sub) {
    var kr = prof.kasaiRecord || {}
    if (sub === 'kasai_periop') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>Kasai 肝门空肠吻合术（HPE）日龄与围术期病历原话</h2><p>以 Kasai 手术日为锚点派生手术日龄与术后天数；术中胆道造影与分型仅照录医生原文</p></div></div>' +
        '<div class="kv-grid">' +
          '<div class="kv-item"><span>出生日期</span><strong>' + esc(kr.bornDate || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>Kasai 手术日期</span><strong>' + esc(kr.kasaiDate || prof.anchorDate || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>Kasai 手术日龄</span><strong>' + (kr.kasaiAgeDays != null ? '生后第 ' + kr.kasaiAgeDays + ' 天' : '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>家长代记分工</span><strong>' + esc(kr.caregiverProxyText || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>主诊医院</span><strong>' + esc(kr.reportOrg || '—') + '</strong></div>' +
          '<div class="kv-item"><span>病案参考编号</span><strong>' + esc(kr.reportRef || '已隐去') + '</strong></div>' +
        '</div>' +
        '<h3 class="sub-h3">术中胆道造影与手术记录病历原文摘录</h3><p class="para">' + esc(kr.cholangiographyVerbatim || '暂无记录') + '</p>' +
        '<h3 class="sub-h3">术后胆汁引流与便色演变记录</h3><p class="para">' + esc(kr.biliaryDrainageNote || '暂无记录') + '</p>' +
        '<h3 class="sub-h3">术后随访关键节点说明</h3><p class="para">' + esc(kr.postKasaiMilestoneNote || '暂无记录') + '</p>' +
      '</section>'
    }

    if (sub === 'cholangitis_proph') {
      var chs = filterPublicRecords(prof.cholangitisEpisodes)
      var trs = prof.treatments || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>术后胆管炎发作与发热+陶土便急诊红旗台账</h2><p>记录发作日期、最高体温、伴随大便比色卡色号及住院抗感染出院小结原文</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-cholangitis">＋ 登记胆管炎/发热观察</button></div>' +
        '<ul class="list">' + (chs.map(function (c) {
          return '<li><div><strong>' + esc(c.episodeOn) + (c.dischargeOn ? ' 至 ' + esc(c.dischargeOn) : '') + ' · 最高体温 ' + fmtNum(c.peakTempC, 1) + '℃ · 伴大便 ' + esc(c.stoolCardNum != null ? c.stoolCardNum + ' 号' : '—') + ' · CRP ' + fmtNum(c.crpMgL, 1) + ' mg/L · 同期 TBIL ' + fmtNum(c.tbilPairedVal, 1) + ' μmol/L</strong>' +
            '<p class="item-body">红旗经过：' + esc(c.redflagNote || '—') + '</p>' +
            '<p class="item-body">出院小结原文：' + esc(c.dischargeSummaryRaw || '—') + '</p>' +
            '<small>' + esc(c.org || '家长代记') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无胆管炎住院记录</li>') + '</ul>' +
      '</section>' +
      '<section class="card">' +
        '<div class="card-head"><div><h2>术后激素阶梯、预防抗生素、熊去氧胆酸与 MCT 历程（同步一图秀泳道）</h2><p>照处方抄录起始日期、执行依从率与每日喂养热卡；本台不换算剂量、不提示加减或停药</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-treatment">＋ 记录术后用药/MCT事件</button></div>' +
        '<ul class="list">' + (trs.map(function (t) {
          return '<li><div><strong><span class="dot" style="background:' + swimColor(t.courseKind) + ';display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;"></span>' + esc(t.title) + '</strong> <span class="tag">' + esc(t.statusText || '在用中') + '</span>' +
            '<p class="item-body">' + esc(t.regimenText || '') + '</p>' +
            '<small>' + esc(t.startDate || '') + (t.endDate ? ' 至 ' + esc(t.endDate) : ' 至今') + ' · ' + esc(courseKindLabel(t.courseKind)) + (t.adherencePct != null ? ' · 执行率 ' + t.adherencePct + '%' : '') + (t.dailyCalorieKcalKg != null ? ' · 热卡 ' + t.dailyCalorieKcalKg + ' kcal/kg/d' : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无术后用药与营养历程</li>') + '</ul>' +
        '<div class="card-foot-actions"><button type="button" class="btn-primary" data-action="add-treatment">＋ 记录术后用药/MCT事件</button></div>' +
      '</section>'
    }

    var scs = filterPublicRecords(prof.stoolColorLogs)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>婴儿大便比色卡（1–7 号）表达面与同期退黄生化（TBIL）两列并置台账</h2><p>左列为家长对着比色卡选的色号（1–3号预警，4–7号黄色胆汁便）与照片归档状态，右列为同期 TBIL，严禁合并或写因果</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-stool">＋ 记一次大便比色卡</button></div>' +
      '<ul class="list">' + (scs.map(function (s) {
        return '<li><div><strong>' + esc(s.observedOn) + ' ｜ 【表达面】比色卡 ' + esc(s.stoolCardNum) + ' 号 · 每日 ' + fmtNum(s.dailyStoolCount, 1) + ' 次 · 黄色便 ' + fmtNum(s.yellowStoolRatio, 0) + '% ｜ 【并置化验面】TBIL ' + fmtNum(s.tbilPairedVal, 1) + ' μmol/L</strong> ' + (s.stoolCardNum >= 4 ? '<span class="tag ok">4–7号黄色便</span>' : '<span class="tag warn">1–3号预警区</span>') +
          '<p class="item-body">' + esc(s.stoolNote || '') + '</p>' +
          '<small>照片状态：' + esc(s.photoState || '无照片') + ' · 记录人：' + esc(s.observerRole || '家长') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无大便比色卡记录</li>') + '</ul>' +
    '</section>'
  }

  function renderCare(prof, sub) {
    if (sub === 'peld_transplant') {
      var pcs = filterPublicRecords(prof.peldTransplantChecklists)
      var peldSnaps = pcs.filter(function (x) { return x.entryKind === 'peld_snapshot' })
      var mats = pcs.filter(function (x) { return x.entryKind !== 'peld_snapshot' })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>PELD 客观要素快照（仅照录病历分值，不自算、不判断移植指征）</h2><p>汇总血清总胆红素 TBIL、凝血 INR、白蛋白 ALB 及门诊病历抄录的 PELD 分值</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-peld-checklist">＋ 新增材料/PELD快照</button></div>' +
        '<ul class="list">' + (peldSnaps.map(function (p) {
          return '<li><div><strong>' + esc(p.itemName) + '</strong> <span class="tag">TBIL ' + fmtNum(p.tbilVal, 1) + ' · INR ' + fmtNum(p.inrVal, 2) + ' · ALB ' + fmtNum(p.albVal, 1) + '</span>' +
            '<p class="item-body">' + esc(p.note || '') + '</p>' +
            '<small>记录日期：' + esc(p.loggedOn || '—') + ' · 来源：' + esc(p.storageWhere || '病历抄录') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无 PELD 要素快照</li>') + '</ul>' +
      '</section>' +
      '<section class="card">' +
        '<div class="card-head"><div><h2>肝移植评估准备材料清单（只归集已有/待补，不评估时机或排序优先级）</h2><p>把要带的手术记录、化验、超声/胃镜报告与疫苗/医保材料集中放在一处；要不要评估由移植团队与主诊医生决定</p></div></div>' +
        '<ul class="list">' + (mats.map(function (m) {
          return '<li><div><strong>' + esc(m.itemName) + '</strong> <span class="tag ' + (m.materialStatus === '已有' ? 'ok' : 'warn') + '">' + esc(m.materialStatus || '待补') + '</span>' +
            '<small>存放位置：' + esc(m.storageWhere || '—') + (m.note ? ' · ' + esc(m.note) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无归集条目</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'growth_nutrition') {
      var gns = filterPublicRecords(prof.growthNutritionLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>MCT 强化营养、脂溶性维生素 A/D/E 与生长发育 Z-score（卧位/站位拆组）</h2><p>2 岁前卧位身长与 2 岁后站位身高拆成独立可比组，不同测量方式不合并比较</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-growth-nutrition">＋ 登记生长与MCT营养</button></div>' +
        '<ul class="list">' + (gns.map(function (e) {
          return '<li><div><strong>' + esc(e.measuredOn) + ' · 【' + esc(e.heightMode) + '】' + fmtNum(e.heightCm, 1) + ' cm（HAZ ' + fmtNum(e.hazZscore, 2) + ' SD）· 体重 ' + fmtNum(e.weightKg, 2) + ' kg（WAZ ' + fmtNum(e.wazZscore, 2) + ' SD）· 热卡 ' + fmtNum(e.dailyCalorieKcalKg, 0) + ' kcal/kg/d</strong>' +
            '<p class="item-body">MCT 强化喂养：' + esc(e.mctFeedingNote || '—') + '</p>' +
            '<small>脂溶性维生素（25(OH)D ' + fmtNum(e.vit25ohdNgMl, 1) + ' / VitA ' + fmtNum(e.vitAUmolL, 2) + ' / VitE ' + fmtNum(e.vitEMgL, 1) + '）：' + esc(e.vitaminAdekNote || '—') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无生长与营养记录</li>') + '</ul>' +
      '</section>'
    }

    var phs = filterPublicRecords(prof.portalHypertensionScreens)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>门脉高压、脾功能亢进与食管胃底静脉曲张筛查独立轨道</h2><p>追踪腹部超声脾脏肋下距离、门静脉流速、血小板计数 PLT 与胃镜静脉曲张报告原文</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-portal-htn">＋ 登记门脉/脾脏筛查</button></div>' +
      '<ul class="list">' + (phs.map(function (p) {
        return '<li><div><strong>' + esc(p.screenedOn) + ' · 脾肋下 ' + fmtNum(p.spleenBelowRibCm, 1) + ' cm · 门静脉流速 ' + fmtNum(p.portalVeinVelCms, 1) + ' cm/s · PLT ' + fmtNum(p.pltCount, 0) + ' ×10⁹/L · 曲张分级 ' + esc(p.varicesScreenLevel != null ? p.varicesScreenLevel + ' 级' : '—') + '</strong>' +
          '<p class="item-body">超声原文：' + esc(p.ultrasoundEchoNote || '—') + '</p>' +
          '<p class="item-body">胃镜原文：' + esc(p.endoscopyVerbatimNote || '—') + '</p>' +
          '<small>软食与照护备忘：' + esc(p.dietPrecautionNote || '—') + ' · 下次复查：' + esc(p.nextDueNote || '—') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无门脉高压筛查记录</li>') + '</ul>' +
    '</section>'
  }

  function renderTrials(prof, sub) {
    if (sub === 'saved') {
      var saved = prof.savedTrials || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>已收藏待问临床研究（' + saved.length + ' 项）</h2><p>登记状态一律未核实，仅供家长在多学科复诊时与主诊医生讨论</p></div></div>' +
        '<ul class="list">' + (saved.map(function (s) {
          return '<li><div><strong>' + esc(s.nctId) + '</strong> <span class="tag ok">' + esc(s.tierLabel) + '</span><small>' + esc(s.statusNote || '登记状态，未核实') + ' · 命中 ' + esc(s.matchedCount) + '/' + esc(s.checkedCount) + '（待确认 ' + esc(s.unknownCount) + '）</small></div></li>'
        }).join('') || '<li class="muted">暂无已收藏研究</li>') + '</ul>' +
      '</section>'
    }

    var TM = window.TRIAL_MATCH || window.BiliaryAtresiaTrialMatch
    var records = state.trialRecords || data().TRIAL_SAMPLES || []
    var kw = (state.trialPrefs.keyword || '').trim().toLowerCase()
    var filtered = records.filter(function (r) {
      if (!kw) return true
      return JSON.stringify(r).toLowerCase().includes(kw)
    })

    var cardsHtml = filtered.map(function (r) {
      var sc = TM ? TM.score(r, state.trialPrefs) : { pct: null, tier: '需补充信息', items: [], reason: '' }
      var scoreText = sc.pct == null ? '待补' : (sc.pct + '%')
      var tierCls = sc.pct >= 75 ? 'ok' : (sc.pct === 0 ? 'warn' : '')
      var evHtml = (sc.items || []).map(function (it) {
        return '<li><b>' + esc(it.state) + '</b> <span>' + esc(it.label) + '</span><small>' + esc(it.got) + '</small></li>'
      }).join('')
      return '<div class="trial-card">' +
        '<div class="tc-main">' +
          '<div class="tc-head"><h3>' + esc(r.title || r.fullTitle) + '</h3><span class="tag">' + esc(r.nctId) + '</span>' + (r.hasChinaSite ? '<span class="tag ok">含中国/港澳台中心</span>' : '') + '</div>' +
          '<p class="tc-meta">' + esc((r.phases || (r.phase ? [r.phase] : [])).join('/') || '未注明分期') + ' · ' + esc(r.studyType || r.rawStudyType || '') + ' · ' + esc(r.overallStatus || r.statusNote || '登记状态，未核实') + '</p>' +
          '<p class="tc-sub">干预/观察方案：' + esc((r.interventions || []).join(' / ') || '—') + '</p>' +
          '<ul class="tc-ev">' + evHtml + '</ul>' +
          '<div class="tc-foot"><span>' + esc(sc.reason) + '</span><a class="btn-mini" href="' + esc(r.sourceUrl || r.url || '#') + '" target="_blank" rel="noopener noreferrer">官方登记页 ↗</a></div>' +
        '</div>' +
        '<div class="tc-score ' + tierCls + '"><small>登记字段符合度</small><strong>' + esc(scoreText) + '</strong><span>' + esc(sc.tier) + '</span><em>' + esc(sc.ok) + ' / ' + esc(sc.m) + ' 项对得上</em></div>' +
      '</div>'
    }).join('')

    return '<section class="card">' +
      '<div class="card-head"><div><h2>先天性胆道闭锁（BA）临床研究粗筛对照（快照共 ' + (state.trialSnapshotTotal || records.length) + ' 项）</h2><p>仅对照客观快照字段；健康志愿者/预防性疫苗试验一律硬排除（0%）；所有登记状态标注「未核实」</p></div></div>' +
      '<div class="toolbar wrap">' +
        '<select id="trial-type" aria-label="研究类型">' +
          '<option value="all"' + (state.trialPrefs.type === 'all' ? ' selected' : '') + '>全部类型</option>' +
          '<option value="interventional"' + (state.trialPrefs.type === 'interventional' ? ' selected' : '') + '>干预性研究</option>' +
          '<option value="observational"' + (state.trialPrefs.type === 'observational' ? ' selected' : '') + '>观察性/自然史研究</option>' +
        '</select>' +
        '<select id="trial-region" aria-label="地区偏好">' +
          '<option value="all"' + (state.trialPrefs.region === 'all' ? ' selected' : '') + '>全球多中心</option>' +
          '<option value="china"' + (state.trialPrefs.region === 'china' ? ' selected' : '') + '>优先含中国/港澳台中心</option>' +
        '</select>' +
        '<select id="trial-subtype" aria-label="研究方向偏好">' +
          '<option value="all"' + (state.trialPrefs.subtype === 'all' ? ' selected' : '') + '>全部 BA 研究方向</option>' +
          '<option value="ba_post_kasai_jaundice"' + (state.trialPrefs.subtype === 'ba_post_kasai_jaundice' ? ' selected' : '') + '>Kasai 术后退黄（激素 / IBAT 抑制剂）</option>' +
          '<option value="ba_cholangitis_stool"' + (state.trialPrefs.subtype === 'ba_cholangitis_stool' ? ' selected' : '') + '>胆管炎预防与大便比色卡筛查</option>' +
          '<option value="ba_portal_nutrition"' + (state.trialPrefs.subtype === 'ba_portal_nutrition' ? ' selected' : '') + '>门脉高压、自体肝生存与 MCT 营养</option>' +
        '</select>' +
        '<input type="search" id="trial-kw" value="' + esc(state.trialPrefs.keyword) + '" placeholder="筛选 NCT / Kasai / Maralixibat / Odevixibat / ChiLDReN…">' +
      '</div>' +
      '<div class="trial-list">' + (cardsHtml || '<p class="muted">没有匹配的研究快照</p>') + '</div>' +
    '</section>'
  }

  function renderRecords(prof, sub) {
    if (sub === 'meds') {
      var meds = filterPublicRecords(prof.meds)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>家长照处方抄录的在服药物台账</h2><p>固定标注「以处方为准」；本台不计算、不换算、不提示加量或减量</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-med">＋ 照处方抄录药物</button></div>' +
        '<ul class="list">' + (meds.map(function (m) {
          return '<li><div><strong>' + esc(m.name) + '</strong><p class="item-body">' + esc(m.schedule || '') + '</p><small>起始日期：' + esc(m.since || '—') + (m.note ? ' · ' + esc(m.note) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无在服药物记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'hospitals') {
      var hs = prof.hospitals || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>就诊医院与小儿外科/儿童肝病随访团队联络备忘</h2><p>记录小儿外科、儿童肝病联合门诊、临床营养科与急诊绿色通道</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-hospital">＋ 登记就诊医院</button></div>' +
        '<ul class="list">' + (hs.map(function (h) {
          return '<li><div><strong>' + esc(h.name) + '</strong><small>' + esc(h.dept || '') + (h.contact ? ' · ' + esc(h.contact) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无医院记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'import') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>本机化验单与观察文本解析（候选核对入库）</h2><p>粘贴生化报告（总胆红素 TBIL、直接胆红素 DBIL、GGT、总胆汁酸 sBA）或家长观察文本，在本机抽取 BA 核心指标候选（in_use=0），家长核对后再写入事实层</p></div></div>' +
        '<textarea id="local-import-text" rows="5" placeholder="示例：\n2026-11-28\n总胆红素: 28.5 μmol/L\n直接胆红素: 16.2 μmol/L\nGGT: 312 U/L\n血小板: 295 ×10⁹/L"></textarea>' +
        '<div class="card-foot-actions"><button type="button" class="btn-primary" data-action="run-local-extract">本机抽取候选</button></div>' +
        (state.lastImportCandidates.length
          ? '<ul class="list">' + state.lastImportCandidates.map(function (c) {
              return '<li><div><strong>' + esc(c.metricCode) + ' = ' + esc(c.valueNum) + ' ' + esc(c.unitRaw || '') + '</strong><small>日期：' + esc(c.occurredAt || '未识别') + ' · 原文：' + esc(c.sourceText || '') + '</small></div></li>'
            }).join('') + '</ul>'
          : '') +
      '</section>'
    }

    var reps = filterPublicRecords(prof.reports)
    var docs = filterPublicRecords(prof.docs)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>核心检查与出院小结原文摘录（' + reps.length + ' 份）</h2><p>Kasai 手术记录、退黄生化、胆管炎出院小结与腹部超声/胃镜原文摘录</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-doc">＋ 登记资料原件</button></div>' +
      '<ul class="list">' + (reps.map(function (r) {
        return '<li><div><strong>' + esc(r.title) + '</strong> <span class="tag ok">' + esc(r.sourceState || '原件已登记') + '</span><p class="item-body">' + esc(r.keyFinding || '') + '</p><small>' + esc(r.reportedOn || '') + ' · ' + esc(r.kind || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无报告摘要</li>') + '</ul>' +
      '<h3 class="sub-h3">已登记原件清单（' + docs.length + ' 件）</h3>' +
      '<ul class="list">' + (docs.map(function (d) {
        return '<li><div><strong>' + esc(d.name) + '</strong> <span class="tag">' + esc(d.state || '已登记') + '</span><small>' + esc(d.docType || '') + ' · ' + esc(d.docDate || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无原件登记</li>') + '</ul>' +
    '</section>'
  }

  function renderVisits(prof, sub) {
    if (sub === 'feelings') {
      var feels = prof.feelings || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>代记家长私密感受与夜间照护情绪区（严格三出口隔离）</h2><p>本区记录缺省标记 is_private=1，绝对不会出现在看板摘要、复诊导出或 AI 对话上下文中</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-feeling">＋ 写一条家长私密记录</button></div>' +
        '<ul class="list">' + (feels.map(function (f) {
          return '<li><div><strong>' + esc(f.topic || '家长私密随记') + '</strong> <span class="tag warn">🔒 私密隔离</span><p class="item-body">' + esc(f.body || '') + '</p><small>' + esc(f.notedOn || '') + ' · ' + esc(f.author || '代记家长') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无私密记录</li>') + '</ul>' +
      '</section>'
    }

    var prep = filterPublicRecords(prof.visitPrep)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>Kasai 术后随访节点与门诊待问问题清单（' + prep.length + ' 条）</h2><p>只提醒随访日期与待问问题，不判断恢复好坏；可一键生成脱敏复诊草稿</p></div>' +
      '<div class="toolbar"><button type="button" class="btn-ghost" data-action="add-visit-prep">＋ 新增节点/问题</button><button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div></div>' +
      '<ul class="list">' + (prep.map(function (v) {
        return '<li><div><strong>' + esc(v.content) + '</strong> <span class="tag ' + (v.answeredOn ? 'ok' : '') + '">' + (v.answeredOn ? '已答复' : '待问/待去') + '</span><small>来源：' + esc(v.sourceRef || '家长整理') + ' · ' + esc(v.addedOn || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无复诊问题</li>') + '</ul>' +
    '</section>'
  }

  function openDialog(title, bodyHtml, onSubmit) {
    var dlg = $('#dialog'), t = $('#dialog-title'), b = $('#dialog-body'), form = $('#dialog-form')
    if (!dlg || !form) return
    t.textContent = title
    b.innerHTML = bodyHtml
    form.onsubmit = function (ev) {
      ev.preventDefault()
      var fd = new FormData(form)
      var obj = {}
      fd.forEach(function (v, k) { obj[k] = v })
      onSubmit(obj)
      dlg.close()
    }
    dlg.showModal()
  }

  function persistRecord(kind, payload, localApply) {
    var prof = currentProfile()
    localApply(prof)
    render()
    if (window.BILIARY_ATRESIA_LIVE_API) {
      fetch((window.BILIARY_ATRESIA_API_BASE || '') + '/api/records', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ kind: kind, profileKey: prof.id, payload: payload })
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status)
        showToast('已写入本机 SQLite 数据库')
      }).catch(function () {
        showToast('已在当前页面更新（离线演示态）')
      })
    } else {
      showToast('已保存至当前演示档案')
    }
  }

  function handleAction(act, el) {
    var prof = currentProfile()
    var today = data().TODAY || '2026-11-28'

    if (act === 'go-page') {
      var to = el.getAttribute('data-to')
      if (to) { state.page = to; render() }
      return
    }
    if (act === 'draft-visit') { postDraftToAgent(buildVisitDraft(prof)); return }

    if (act === 'create-subject') {
      openDialog('新建患儿档案（家长代记）',
        '<label class="fld"><span>患儿称呼/化名 *</span><input name="name" required placeholder="如：陈小禾"></label>' +
        '<label class="fld"><span>年龄（岁，婴儿可填小数如 0.3）</span><input name="ageYears" type="number" step="0.01" min="0" max="18" placeholder="如：0.35"></label>' +
        '<label class="fld"><span>手术日龄与代记家长标签</span><input name="tag" placeholder="如：4个月 · 生后55天Kasai · 妈妈代记"></label>' +
        '<label class="fld"><span>Kasai 手术或建档日期</span><input name="anchorDate" type="date" value="' + today + '"></label>',
        function (v) {
          var newId = 'biliary-atresia-' + Date.now().toString(36)
          var newProf = {
            id: newId, name: v.name.trim(), ageYears: v.ageYears ? Number(v.ageYears) : null, isDemo: false,
            tag: v.tag || '新建先天性胆道闭锁（BA）家长代记随访档案', headline: v.name.trim() + ' 的本机家长代记档案，可陆续登记大便比色卡 1–7 号、Kasai 术后退黄生化、胆管炎红旗与生长 Z-score。',
            anchorDate: v.anchorDate || today, anchorLabel: 'Kasai 手术或建档起点', dashKeys: ['INFANT_STOOL_CARD_GRADE', 'TBIL', 'CHOLANGITIS_FLARE_GRADE', 'PORTAL_VARICES_RISK_GRADE'],
            kasaiRecord: { kasaiDate: v.anchorDate || today }, stoolColorLogs: [], cholangitisEpisodes: [], treatments: [], labs: [], portalHypertensionScreens: [], peldTransplantChecklists: [], growthNutritionLogs: [], meds: [], visitPrep: [], feelings: [], reports: [], docs: [], hospitals: [], savedTrials: []
          }
          data().profiles.push(newProf)
          state.profileId = newId
          render()
          if (window.BILIARY_ATRESIA_LIVE_API) {
            fetch((window.BILIARY_ATRESIA_API_BASE || '') + '/api/subjects', {
              method: 'POST', headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ profileKey: newId, name: newProf.name, ageYears: newProf.ageYears, tag: newProf.tag, anchorDate: newProf.anchorDate, kasaiDate: newProf.anchorDate })
            }).then(function () { showToast('新患儿档案已持久化至本机 SQLite') }).catch(function () {})
          } else { showToast('已新建患儿档案：' + newProf.name) }
        })
      return
    }

    if (act === 'add-lab') {
      var cat = el.getAttribute('data-cat') || ''
      var opts = metricDefs().filter(function (d) { return !cat || d.category === cat }).map(function (d) {
        return '<option value="' + esc(d.key) + '">' + esc(shortTitleOf(d)) + '（' + esc(d.unit) + '）</option>'
      }).join('')
      openDialog('登记化验或家长观察数值',
        '<label class="fld"><span>选择指标 *</span><select name="metricKey">' + opts + '</select></label>' +
        '<label class="fld"><span>日期 *</span><input name="date" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>测量/观察数值 *</span><input name="value" type="number" step="any" required placeholder="输入客观数值"></label>' +
        '<label class="fld"><span>随访阶段或测量方式（身长/身高请注明卧位或站位）</span><input name="carePhase" placeholder="如：术后3个月复查 / 卧位身长"></label>' +
        '<label class="fld"><span>检验机构/备注</span><input name="note" placeholder="选填"></label>',
        function (v) {
          var d = defOf(v.metricKey)
          var rec = { metricKey: v.metricKey, date: v.date || today, value: Number(v.value), unit: d ? d.unit : '', carePhase: v.carePhase || '术后随访', method: '手工登记', org: '家长代记', note: v.note || '' }
          persistRecord('lab', rec, function (p) { p.labs = (p.labs || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-stool') {
      openDialog('记一次婴儿大便比色卡（1–7 号）',
        '<label class="fld"><span>观察日期 *</span><input name="observedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>比色卡色号（1–3号预警，4–7号黄色便）*</span><select name="stoolCardNum">' +
          stoolPalette().map(function (s) { return '<option value="' + s.num + '"' + (s.num === 5 ? ' selected' : '') + '>' + esc(s.label) + '</option>' }).join('') +
        '</select></label>' +
        '<label class="fld"><span>当日排便次数（次/天）</span><input name="dailyStoolCount" type="number" step="0.5" value="3"></label>' +
        '<label class="fld"><span>本周黄色便占比 (%)</span><input name="yellowStoolRatio" type="number" min="0" max="100" value="100"></label>' +
        '<label class="fld"><span>同期并置 TBIL (μmol/L，选填)</span><input name="tbilPairedVal" type="number" step="0.1"></label>' +
        '<label class="fld"><span>照片归档状态</span><select name="photoState"><option value="有（本机相册已留档）">有（本机相册已留档）</option><option value="无照片">无照片</option></select></label>' +
        '<label class="fld"><span>观察人与备注</span><input name="stoolNote" placeholder="如：妈妈观察，亮黄色成形软便"></label>',
        function (v) {
          var rec = {
            observedOn: v.observedOn || today,
            stoolCardNum: Number(v.stoolCardNum || 5),
            dailyStoolCount: v.dailyStoolCount !== '' ? Number(v.dailyStoolCount) : null,
            yellowStoolRatio: v.yellowStoolRatio !== '' ? Number(v.yellowStoolRatio) : null,
            tbilPairedVal: v.tbilPairedVal !== '' ? Number(v.tbilPairedVal) : null,
            photoState: v.photoState || '无照片',
            observerRole: '家长代记',
            stoolNote: v.stoolNote || ''
          }
          persistRecord('stool_color', rec, function (p) {
            p.stoolColorLogs = [rec].concat(p.stoolColorLogs || [])
            p.labs = (p.labs || []).concat([{ metricKey: 'INFANT_STOOL_CARD_GRADE', date: rec.observedOn, value: rec.stoolCardNum, unit: '号', carePhase: '日常便色记录', method: '家长对照1–7号比色卡', org: '家长代记', note: rec.stoolNote }])
          })
        })
      return
    }

    if (act === 'add-cholangitis') {
      openDialog('登记术后胆管炎/发热红旗观察',
        '<label class="fld"><span>起病日期 *</span><input name="episodeOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>最高体温 (℃) *</span><input name="peakTempC" type="number" step="0.1" value="38.2" required></label>' +
        '<label class="fld"><span>伴随大便比色卡色号 (1–7 号)</span><input name="stoolCardNum" type="number" min="1" max="7" value="3"></label>' +
        '<label class="fld"><span>红旗观察分级 (0–3 级)</span><input name="cholangitisFlareLevel" type="number" min="0" max="3" value="2"></label>' +
        '<label class="fld"><span>CRP (mg/L，选填)</span><input name="crpMgL" type="number" step="0.1"></label>' +
        '<label class="fld"><span>同期 TBIL (μmol/L，选填)</span><input name="tbilPairedVal" type="number" step="0.1"></label>' +
        '<label class="fld"><span>症状与就医经过原文</span><textarea name="redflagNote" rows="2"></textarea></label>',
        function (v) {
          var rec = {
            episodeOn: v.episodeOn || today,
            peakTempC: v.peakTempC !== '' ? Number(v.peakTempC) : null,
            stoolCardNum: v.stoolCardNum !== '' ? Number(v.stoolCardNum) : null,
            cholangitisFlareLevel: v.cholangitisFlareLevel !== '' ? Number(v.cholangitisFlareLevel) : null,
            crpMgL: v.crpMgL !== '' ? Number(v.crpMgL) : null,
            tbilPairedVal: v.tbilPairedVal !== '' ? Number(v.tbilPairedVal) : null,
            redflagNote: v.redflagNote || '',
            org: '家长代记'
          }
          persistRecord('cholangitis', rec, function (p) { p.cholangitisEpisodes = [rec].concat(p.cholangitisEpisodes || []) })
        })
      return
    }

    if (act === 'add-treatment') {
      openDialog('记录术后激素/抗生素或 MCT 营养事件（同步显示于一图秀泳道）',
        '<label class="fld"><span>干预类别 *</span><select name="courseKind">' +
          '<option value="steroid_taper">Kasai 术后激素阶梯方案</option>' +
          '<option value="antibiotic_prophylaxis">术后预防性抗生素</option>' +
          '<option value="udca_choleretic">熊去氧胆酸利胆支持</option>' +
          '<option value="mct_high_calorie">高 MCT 特殊配方/热量强化</option>' +
          '<option value="vitamin_adek">脂溶性维生素 A/D/E/K</option>' +
          '<option value="other">其他术后随访事件</option>' +
        '</select></label>' +
        '<label class="fld"><span>简短标题（用于泳道展示）*</span><input name="title" required placeholder="如：术后预防抗生素 / 高MCT强化"></label>' +
        '<label class="fld"><span>处方医嘱原文抄录</span><textarea name="regimenText" rows="2" placeholder="照处方抄录（以处方为准，不换算剂量）"></textarea></label>' +
        '<label class="fld"><span>开始日期 *</span><input name="startDate" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>结束日期（在用中可留空）</span><input name="endDate" type="date"></label>' +
        '<label class="fld"><span>处方执行依从率 (%)</span><input name="adherencePct" type="number" min="0" max="100" value="96"></label>',
        function (v) {
          var rec = { courseKind: v.courseKind, title: v.title.trim(), regimenText: v.regimenText || '', startDate: v.startDate || today, endDate: v.endDate || null, adherencePct: v.adherencePct !== '' ? Number(v.adherencePct) : null, statusText: v.endDate ? '已按医嘱完成' : '在用中', org: '家长代记' }
          persistRecord('treatment', rec, function (p) { p.treatments = (p.treatments || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-portal-htn') {
      openDialog('登记门脉高压、脾脏超声与胃镜随访',
        '<label class="fld"><span>检查日期 *</span><input name="screenedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>脾脏肋下距离 (cm)</span><input name="spleenBelowRibCm" type="number" step="0.1"></label>' +
        '<label class="fld"><span>门静脉流速 (cm/s)</span><input name="portalVeinVelCms" type="number" step="0.1"></label>' +
        '<label class="fld"><span>血小板计数 PLT (×10⁹/L)</span><input name="pltCount" type="number" step="1"></label>' +
        '<label class="fld"><span>门脉/曲张筛查分级 (0–3 级)</span><input name="varicesScreenLevel" type="number" min="0" max="3" value="0"></label>' +
        '<label class="fld"><span>超声报告原文</span><input name="ultrasoundEchoNote"></label>' +
        '<label class="fld"><span>胃镜报告原文</span><input name="endoscopyVerbatimNote"></label>',
        function (v) {
          var rec = { screenedOn: v.screenedOn || today, trackKind: 'ultrasound', spleenBelowRibCm: v.spleenBelowRibCm !== '' ? Number(v.spleenBelowRibCm) : null, portalVeinVelCms: v.portalVeinVelCms !== '' ? Number(v.portalVeinVelCms) : null, pltCount: v.pltCount !== '' ? Number(v.pltCount) : null, varicesScreenLevel: v.varicesScreenLevel !== '' ? Number(v.varicesScreenLevel) : null, ultrasoundEchoNote: v.ultrasoundEchoNote || '', endoscopyVerbatimNote: v.endoscopyVerbatimNote || '', org: '家长代记' }
          persistRecord('portal_htn', rec, function (p) { p.portalHypertensionScreens = [rec].concat(p.portalHypertensionScreens || []) })
        })
      return
    }

    if (act === 'add-peld-checklist') {
      openDialog('新增移植准备材料或 PELD 要素快照（只归集不判指征）',
        '<label class="fld"><span>条目类别 *</span><select name="entryKind"><option value="transplant_material">移植评估准备材料（已有/待补）</option><option value="peld_snapshot">PELD 客观要素与病历分值抄录</option></select></label>' +
        '<label class="fld"><span>条目名称 *</span><input name="itemName" required placeholder="如：2026-11 腹部超声原件 / PELD抄录快照"></label>' +
        '<label class="fld"><span>材料状态</span><select name="materialStatus"><option value="已有">已有</option><option value="待补">待补</option></select></label>' +
        '<label class="fld"><span>存放位置</span><input name="storageWhere" placeholder="如：家里文件夹 / 手机扫描件"></label>' +
        '<label class="fld"><span>备注</span><input name="note"></label>',
        function (v) {
          var rec = { entryKind: v.entryKind, itemName: v.itemName.trim(), materialStatus: v.materialStatus || '已有', storageWhere: v.storageWhere || '家长整理', loggedOn: today, note: v.note || '' }
          persistRecord('peld_checklist', rec, function (p) { p.peldTransplantChecklists = (p.peldTransplantChecklists || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-growth-nutrition') {
      openDialog('登记生长发育（区分卧位身长/站位身高）、Z-score 与 MCT 营养',
        '<label class="fld"><span>测量日期 *</span><input name="measuredOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>测量方式（拆分可比组）*</span><select name="heightMode"><option value="卧位身长（2岁前独立可比组）">卧位身长（2岁前独立可比组）</option><option value="站位身高（2岁后独立可比组）">站位身高（2岁后独立可比组）</option></select></label>' +
        '<label class="fld"><span>身长或身高 (cm)</span><input name="heightCm" type="number" step="0.1"></label>' +
        '<label class="fld"><span>体重 (kg)</span><input name="weightKg" type="number" step="0.01"></label>' +
        '<label class="fld"><span>身长/身高 Z-score HAZ (SD)</span><input name="hazZscore" type="number" step="0.01"></label>' +
        '<label class="fld"><span>体重 Z-score WAZ (SD)</span><input name="wazZscore" type="number" step="0.01"></label>' +
        '<label class="fld"><span>每日热卡摄入估计 (kcal/kg/d)</span><input name="dailyCalorieKcalKg" type="number" step="1"></label>' +
        '<label class="fld"><span>MCT 强化喂养记录</span><input name="mctFeedingNote"></label>',
        function (v) {
          var rec = { measuredOn: v.measuredOn || today, heightMode: v.heightMode, heightCm: v.heightCm !== '' ? Number(v.heightCm) : null, weightKg: v.weightKg !== '' ? Number(v.weightKg) : null, hazZscore: v.hazZscore !== '' ? Number(v.hazZscore) : null, wazZscore: v.wazZscore !== '' ? Number(v.wazZscore) : null, dailyCalorieKcalKg: v.dailyCalorieKcalKg !== '' ? Number(v.dailyCalorieKcalKg) : null, mctFeedingNote: v.mctFeedingNote || '', org: '家长代记' }
          persistRecord('growth_nutrition', rec, function (p) { p.growthNutritionLogs = [rec].concat(p.growthNutritionLogs || []) })
        })
      return
    }

    if (act === 'add-visit-prep') {
      openDialog('新增随访节点或门诊待问问题',
        '<label class="fld"><span>条目类型</span><select name="itemKind"><option value="question">待问医生问题</option><option value="followup_node">术后随访节点提醒</option></select></label>' +
        '<label class="fld"><span>内容 *</span><textarea name="content" rows="3" required placeholder="输入下次复诊日期提醒或想问小儿外科/儿童肝病科医生的问题"></textarea></label>' +
        '<label class="fld"><span>关联记录</span><input name="sourceRef" placeholder="如：术后3个月复查 / 便色变化 / 门脉超声"></label>',
        function (v) {
          var rec = { kind: v.itemKind || 'question', itemKind: v.itemKind || 'question', content: v.content.trim(), sourceRef: v.sourceRef || '家长整理', addedOn: today, answeredOn: null, selectedForExport: true }
          persistRecord('visit_prep', rec, function (p) { p.visitPrep = (p.visitPrep || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-feeling') {
      openDialog('写一条家长私密感受（严格三出口隔离）',
        '<label class="fld"><span>主题</span><input name="topic" placeholder="如：夜间喂养观察或术后照护心情"></label>' +
        '<label class="fld"><span>内容 *</span><textarea name="body" rows="3" required></textarea></label>',
        function (v) {
          var rec = { kind: 'feel', notedOn: today, topic: v.topic || '家长私密随记', body: v.body.trim(), author: '代记家长', private: true }
          persistRecord('feeling', rec, function (p) { p.feelings = [rec].concat(p.feelings || []) })
        })
      return
    }

    if (act === 'add-med') {
      openDialog('照处方抄录在服药物',
        '<label class="fld"><span>药物名称 *</span><input name="name" required placeholder="如：熊去氧胆酸片 / 脂溶性维生素滴剂"></label>' +
        '<label class="fld"><span>处方医嘱原文（以处方为准）</span><input name="schedule" placeholder="如：每日按处方分次口服（以处方为准）"></label>' +
        '<label class="fld"><span>开具科室/备注</span><input name="note"></label>',
        function (v) {
          var rec = { name: v.name.trim(), schedule: v.schedule || '以处方为准', since: today, note: v.note || '' }
          persistRecord('med', rec, function (p) { p.meds = (p.meds || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-doc') {
      openDialog('登记资料原件',
        '<label class="fld"><span>文件名称 *</span><input name="name" required placeholder="如：2026-11-28_退黄肝功生化与超声报告.pdf"></label>' +
        '<label class="fld"><span>资料类型</span><input name="docType" value="检查报告原件"></label>',
        function (v) {
          var rec = { name: v.name.trim(), docType: v.docType || '检查报告原件', docDate: today, state: '已登记' }
          persistRecord('doc', rec, function (p) { p.docs = [rec].concat(p.docs || []) })
        })
      return
    }

    if (act === 'add-hospital') {
      openDialog('登记就诊医院与专科门诊',
        '<label class="fld"><span>医院名称 *</span><input name="name" required></label>' +
        '<label class="fld"><span>科室</span><input name="dept" placeholder="如：小儿外科 / 儿童肝病联合门诊"></label>' +
        '<label class="fld"><span>门诊时间/联络备忘</span><input name="contact"></label>',
        function (v) {
          var rec = { name: v.name.trim(), dept: v.dept || '', contact: v.contact || '' }
          prof.hospitals = (prof.hospitals || []).concat([rec])
          render()
          if (window.BILIARY_ATRESIA_LIVE_API) {
            fetch((window.BILIARY_ATRESIA_API_BASE || '') + '/api/hospitals', {
              method: 'POST', headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ profileKey: prof.id, name: rec.name, dept: rec.dept, contact: rec.contact })
            }).catch(function () {})
          }
          showToast('已登记就诊医院')
        })
      return
    }

    if (act === 'run-local-extract') {
      var txt = ($('#local-import-text') && $('#local-import-text').value) || ''
      if (!txt.trim()) { showToast('请先粘贴报告文本'); return }
      var found = []
      var lines = txt.split(/\r?\n/)
      var curDate = today
      lines.forEach(function (line) {
        var dm = line.match(/(\d{4}-\d{2}-\d{2})/)
        if (dm) curDate = dm[1]
        metricDefs().forEach(function (d) {
          var m = line.match(new RegExp('(?:' + d.key + '|' + shortTitleOf(d).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')\\s*[:：\\s]\\s*([+-]?\\d+(?:\\.\\d+)?)', 'i'))
          if (m) found.push({ metricCode: d.key, valueNum: Number(m[1]), unitRaw: d.unit, occurredAt: curDate, sourceText: line.trim() })
        })
      })
      state.lastImportCandidates = found
      render()
      showToast(found.length ? '本机抽取 ' + found.length + ' 条候选' : '未识别出先天性胆道闭锁核心指标')
    }
  }

  function render() {
    var prof = currentProfile()
    var sel = $('#profile-select')
    if (sel) {
      sel.innerHTML = (data().profiles || []).map(function (p) {
        return '<option value="' + esc(p.id) + '"' + (p.id === prof.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'
      }).join('')
    }
    var meta = $('#profile-meta')
    if (meta) meta.textContent = prof.tag || ''

    var nav = $('#nav')
    if (nav) {
      nav.innerHTML = NAV_ITEMS.map(function (item) {
        return '<button type="button" class="nav-btn' + (state.page === item.key ? ' active' : '') + '" data-nav="' + item.key + '"><span>' + esc(item.label) + '</span><small>' + esc(item.sub) + '</small></button>'
      }).join('')
    }

    var curNav = NAV_ITEMS[0]
    for (var i = 0; i < NAV_ITEMS.length; i++) if (NAV_ITEMS[i].key === state.page) curNav = NAV_ITEMS[i]
    if ($('#page-title')) $('#page-title').textContent = curNav.label
    if ($('#page-sub')) $('#page-sub').textContent = curNav.sub

    var curSub = state.sub[curNav.key] || curNav.subs[0].key
    var subtabs = $('#subtabs')
    if (subtabs) {
      subtabs.innerHTML = curNav.subs.map(function (s) {
        return '<button type="button" role="tab" class="subtab' + (curSub === s.key ? ' active' : '') + '" aria-selected="' + (curSub === s.key ? 'true' : 'false') + '" data-sub="' + s.key + '">' + esc(s.label) + '</button>'
      }).join('')
    }

    var main = $('#main')
    if (main) {
      if (state.page === 'dashboard') main.innerHTML = renderDashboard(prof, curSub)
      else if (state.page === 'metrics') main.innerHTML = renderMetrics(prof, curSub)
      else if (state.page === 'timeline') main.innerHTML = renderTimeline(prof, curSub)
      else if (state.page === 'treatment') main.innerHTML = renderTreatment(prof, curSub)
      else if (state.page === 'care') main.innerHTML = renderCare(prof, curSub)
      else if (state.page === 'trials') main.innerHTML = renderTrials(prof, curSub)
      else if (state.page === 'records') main.innerHTML = renderRecords(prof, curSub)
      else if (state.page === 'visits') main.innerHTML = renderVisits(prof, curSub)
    }
  }

  function bindEvents() {
    document.addEventListener('click', function (ev) {
      var navBtn = ev.target.closest('[data-nav]')
      if (navBtn) { state.page = navBtn.getAttribute('data-nav'); render(); return }

      var subBtn = ev.target.closest('[data-sub]')
      if (subBtn) { state.sub[state.page] = subBtn.getAttribute('data-sub'); render(); return }

      var flipCard = ev.target.closest('[data-flip]')
      if (flipCard) {
        var k = flipCard.getAttribute('data-flip')
        state.flipped[k] = !state.flipped[k]
        flipCard.classList.toggle('flipped', state.flipped[k])
        return
      }

      var dot = ev.target.closest('[data-pin-metric]')
      if (dot) {
        var mk = dot.getAttribute('data-pin-metric'), idx = Number(dot.getAttribute('data-pin-idx'))
        var def = defOf(mk), rows = labsFor(currentProfile(), mk, state.range)
        if (def && rows[idx]) {
          state.pinnedPoint = { title: shortTitleOf(def), date: rows[idx].date, value: fmtNum(rows[idx].value, def.decimals), unit: def.unit, org: rows[idx].org }
          render()
        }
        return
      }

      var actBtn = ev.target.closest('[data-action]')
      if (actBtn) { handleAction(actBtn.getAttribute('data-action'), actBtn); return }
    })

    document.addEventListener('change', function (ev) {
      var t = ev.target
      if (t.id === 'profile-select') {
        state.profileId = t.value
        var prof = currentProfile()
        state.sel = (prof.dashKeys && prof.dashKeys.length) ? prof.dashKeys.slice() : ['INFANT_STOOL_CARD_GRADE', 'TBIL', 'CHOLANGITIS_FLARE_GRADE', 'PORTAL_VARICES_RISK_GRADE']
        state.pinnedPoint = null
        render()
      } else if (t.id === 'chart-range') {
        state.range = t.value; render()
      } else if (t.id === 'toggle-episodes') {
        state.showEpisodes = t.checked; render()
      } else if (t.hasAttribute('data-pick-metric')) {
        var k = t.getAttribute('data-pick-metric')
        var idx = state.sel.indexOf(k)
        if (t.checked && state.sel.length >= 4) { t.checked = false; showToast('一图秀最多同时叠加 4 项指标，请先取消一项'); return }
        if (!t.checked && state.sel.length <= 1) { t.checked = true; showToast('至少保留 1 项指标'); return }
        if (t.checked && idx < 0) state.sel.push(k)
        if (!t.checked && idx >= 0) state.sel.splice(idx, 1)
        render()
      } else if (t.id === 'trial-type') { state.trialPrefs.type = t.value; render()
      } else if (t.id === 'trial-region') { state.trialPrefs.region = t.value; render()
      } else if (t.id === 'trial-subtype') { state.trialPrefs.subtype = t.value; render() }
    })

    document.addEventListener('input', function (ev) {
      if (ev.target.id === 'trial-kw') { state.trialPrefs.keyword = ev.target.value; render() }
    })

    if ($('#btn-theme')) $('#btn-theme').onclick = function () {
      state.themeIdx = (state.themeIdx + 1) % THEMES.length
      document.documentElement.setAttribute('data-theme', THEMES[state.themeIdx])
    }
    if ($('#btn-font')) $('#btn-font').onclick = function () {
      state.largeFont = !state.largeFont
      document.body.classList.toggle('large', state.largeFont)
    }
    if ($('#btn-menu')) $('#btn-menu').onclick = function () {
      var sb = $('#sidebar'); if (sb) sb.classList.toggle('open')
    }
    if ($('#agent-toggle')) $('#agent-toggle').onclick = function () {
      var p = $('#agent-pane'); if (p) p.classList.toggle('collapsed')
    }
    if ($('#btn-agent-close')) $('#btn-agent-close').onclick = function () {
      var p = $('#agent-pane'); if (p) p.classList.add('collapsed')
    }
    if ($('#btn-agent-send')) $('#btn-agent-send').onclick = function () {
      var inp = $('#agent-input'), body = $('#agent-body')
      if (!inp || !body || !inp.value.trim()) return
      var txt = inp.value.trim()
      body.innerHTML += '<div class="agent-msg user">' + esc(txt) + '</div>' +
        '<div class="agent-msg bot">（演示模式）已收到脱敏复诊草稿；在 DSH Desktop 宿主态中，右侧将直接承接原生 AI 对话引擎。</div>'
      inp.value = ''
      body.scrollTop = body.scrollHeight
    }
    if ($('#dialog-close')) $('#dialog-close').onclick = function () { $('#dialog').close() }
    if ($('#dialog-cancel')) $('#dialog-cancel').onclick = function () { $('#dialog').close() }
  }

  window.BILIARY_ATRESIA_APP = {
    info: APP_INFO,
    state: state,
    render: render
  }

  document.addEventListener('DOMContentLoaded', function () {
    bindEvents()
    render()
  })
})()


/* ── 开发版/宿主态数据源（scripts/migrate-public.mjs 注入点；原型无此块）── */
;(function () {
  var apiBase = "__API_BASE__"
  if (location.protocol === 'file:') return
  if (window.parent !== window) {
    var dieIds = ['agent-pane', 'agent-splitter', 'agent-toggle']
    for (var i = 0; i < dieIds.length; i++) {
      var dead = document.getElementById(dieIds[i])
      if (dead && dead.parentNode) dead.parentNode.removeChild(dead)
    }
  }
  window.BILIARY_ATRESIA_API_BASE = apiBase
  fetch(apiBase + '/api/bootstrap').then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status)
    return r.json()
  }).then(function (b) {
    if (!b || !Array.isArray(b.profiles) || !b.profiles.length || b.TODAY == null) throw new Error('bootstrap 形状不符')
    window.BILIARY_ATRESIA_LIVE_API = true
    window.DEMO_DATA.TODAY = b.TODAY
    window.DEMO_DATA.profiles = b.profiles
    if (Array.isArray(b.METRIC_DEFS) && b.METRIC_DEFS.length) window.DEMO_DATA.METRIC_DEFS = b.METRIC_DEFS
    if (Array.isArray(b.METRIC_GROUPS) && b.METRIC_GROUPS.length) window.DEMO_DATA.METRIC_GROUPS = b.METRIC_GROUPS
    var app = window.BILIARY_ATRESIA_APP
    if (app && app.render) {
      app.state.profileId = b.profiles[0].id
      app.render()
    }
  }).catch(function (e) {
    console.warn('[bapal] bootstrap 不可用，继续使用演示数据：', String((e && e.message) || e))
  })
  fetch(apiBase + '/api/trials').then(function (r) {
    return r.ok ? r.json() : null
  }).then(function (t) {
    if (t && Array.isArray(t.records) && t.records.length && window.BILIARY_ATRESIA_APP) {
      window.BILIARY_ATRESIA_APP.state.trialRecords = t.records
      if (t.total) window.BILIARY_ATRESIA_APP.state.trialSnapshotTotal = t.total
      if (window.BILIARY_ATRESIA_APP.state.page === 'trials') window.BILIARY_ATRESIA_APP.render()
    }
  }).catch(function () {})
})()

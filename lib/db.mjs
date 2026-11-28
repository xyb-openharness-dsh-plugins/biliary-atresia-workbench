/**
 * 小胆宝 BaPal · 真实 SQLite 持久化层（对应 schema/schema.sql & 0001_initial.sql）
 *
 * 硬约束：
 *  1. 迁移只增不改（schema/00*.sql 按编号执行并记录 sha256 账本）；
 *  2. 裸 SELECT 一律 ORDER BY rowid 保证读序确定；
 *  3. 演示种子直接同源读取 public/demo-data.js（开发态回退 prototypes/v0.1/demo-data.js），杜绝两套数据漂移；
 *  4. 三出口私密隔离走 lib/privacy.mjs 的 filterPublicRecords / stripPrivateFromBootstrap；
 *  5. 全部事实写入支持版本字段 ver，新建真实档案写 is_demo = 0 与张小宝/刘小玥演示档案并存。
 */
import { DatabaseSync } from 'node:sqlite'
import { readFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import { filterPublicRecords, stripPrivateFromBootstrap, countPrivateRecords } from './privacy.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT_DIR = join(HERE, '..')
export const SCHEMA_DIR = join(ROOT_DIR, 'schema')

export function migrationFiles(dir = SCHEMA_DIR) {
  if (!existsSync(dir)) return []
  return readdirSync(dir).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()
}

export function sha256(text) {
  return createHash('sha256').update(text).digest('hex')
}

export function openStore(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  db.exec('PRAGMA foreign_keys = ON;')
  db.exec('PRAGMA journal_mode = WAL;')
  migrate(db)
  return db
}

export function migrate(db, dir = SCHEMA_DIR) {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    migration TEXT PRIMARY KEY,
    sha256 TEXT NOT NULL,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
  );`)
  const applied = new Set(
    db.prepare('SELECT migration FROM schema_migrations ORDER BY rowid').all().map((r) => r.migration),
  )
  const files = migrationFiles(dir)
  let ran = 0
  for (const f of files) {
    if (applied.has(f)) continue
    const sql = readFileSync(join(dir, f), 'utf8')
    db.exec('BEGIN')
    try {
      db.exec(sql)
      db.prepare('INSERT INTO schema_migrations (migration, sha256) VALUES (?,?)').run(f, sha256(sql))
      db.exec('COMMIT')
      ran += 1
    } catch (error) {
      db.exec('ROLLBACK')
      throw new Error(`迁移 ${f} 失败：${error.message}`)
    }
  }
  return { ran, total: files.length }
}

export function closeStore(db) {
  try { db?.close?.() } catch { /* 已关闭 */ }
}

export function tableNames(db) {
  return db.prepare(`SELECT name FROM sqlite_master WHERE type='table'
    AND name NOT LIKE 'sqlite_%' AND name <> 'schema_migrations' ORDER BY name`).all().map((r) => r.name)
}

let _cachedSeed = null
export function loadDemoSeed() {
  if (_cachedSeed) return _cachedSeed
  const cands = [
    join(ROOT_DIR, 'public', 'demo-data.js'),
    join(ROOT_DIR, 'prototypes', 'v0.1', 'demo-data.js'),
  ]
  const file = cands.find((p) => existsSync(p))
  if (!file) throw new Error('找不到 demo-data.js（既无 public/ 也无 prototypes/v0.1/）')
  const code = readFileSync(file, 'utf8')
  const sandbox = { window: {} }
  sandbox.globalThis = sandbox.window
  runInNewContext(code, sandbox, { filename: file })
  if (!sandbox.window.DEMO_DATA) throw new Error('demo-data.js 未导出 DEMO_DATA')
  _cachedSeed = sandbox.window.DEMO_DATA
  return _cachedSeed
}

export function hasDemoData(db) {
  const row = db.prepare('SELECT COUNT(*) AS n FROM subjects WHERE is_demo = 1').get()
  return Number(row?.n || 0) > 0
}

const CHILD_TABLES = [
  'lab_results', 'stool_color_logs', 'kasai_perioperative_records', 'cholangitis_episodes',
  'post_kasai_prophylaxis_logs', 'portal_hypertension_screens', 'peld_transplant_checklists',
  'growth_nutrition_logs', 'feelings_logs', 'visit_prep_items', 'trials_matches',
  'viewpoints', 'reports', 'hospitals', 'documents', 'meds', 'profile_facts',
  'section_titles', 'metric_group_titles',
]

export const DEFAULT_METRIC_GROUPS = [
  { key: 'stool_color_card', title: '1. 婴儿大便比色卡与胆汁排泄观察' },
  { key: 'kasai_jaundice_clearance', title: '2. Kasai 术后退黄核心生化（TBIL/DBIL/sBA）' },
  { key: 'cholangitis_redflag', title: '3. 术后胆管炎红旗与发热炎症监测' },
  { key: 'liver_enzymes_function', title: '4. 肝细胞损伤与合成功能（ALT/AST/ALB）' },
  { key: 'portal_htn_spleen', title: '5. 门脉高压、脾亢与静脉曲张筛查' },
  { key: 'peld_coagulation', title: '6. PELD 要素与凝血/维生素 K 监测' },
  { key: 'fat_soluble_vitamins', title: '7. 脂溶性维生素 A/D/E 营养水平' },
  { key: 'mct_growth_zscore', title: '8. MCT 强化营养与生长发育 Z-score' },
  { key: 'post_kasai_med_adherence', title: '9. 术后预防用药与高热卡喂养执行' },
]

export function seedDemoData(db, { force = false } = {}) {
  if (!force && hasDemoData(db)) {
    const n = db.prepare('SELECT COUNT(*) AS n FROM subjects').get().n
    return { skipped: true, profiles: Number(n) }
  }
  const seed = loadDemoSeed()
  db.exec('BEGIN')
  try {
    if (force) {
      const demoKeys = db.prepare('SELECT profile_key FROM subjects WHERE is_demo = 1 ORDER BY rowid').all().map((r) => r.profile_key)
      for (const k of demoKeys) {
        for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(k)
        db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(k)
      }
    }

    const insMetric = db.prepare(`INSERT OR REPLACE INTO metric_defs
      (key, title, category, unit, decimals, chart_mode, change_mode, color, ctcae_term, note, ord)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    ;(seed.METRIC_DEFS || []).forEach((m, idx) => {
      insMetric.run(
        m.key, m.title, m.category, m.unit, m.decimals ?? 1,
        m.chartMode || 'curve', m.changeMode || 'pct',
        m.color || '#22664e', m.ctcaeTerm ?? null, m.note ?? null, idx,
      )
    })

    const insSubject = db.prepare(`INSERT OR REPLACE INTO subjects
      (profile_key, name, age_years, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    const insGroupTitle = db.prepare(`INSERT OR REPLACE INTO metric_group_titles
      (profile_key, category, title, ord) VALUES (?,?,?,?)`)
    const insKasai = db.prepare(`INSERT INTO kasai_perioperative_records
      (profile_key, born_date, dx_date, kasai_date, kasai_age_days, cholangiography_verbatim,
       biliary_drainage_note, post_kasai_milestone_note, caregiver_proxy_text, report_org, report_ref, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insStool = db.prepare(`INSERT INTO stool_color_logs
      (profile_key, observed_on, stool_card_num, daily_stool_count, yellow_stool_ratio, photo_state,
       observer_role, tbil_paired_val, stool_note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insChol = db.prepare(`INSERT INTO cholangitis_episodes
      (profile_key, episode_on, discharge_on, peak_temp_c, stool_card_num, cholangitis_flare_level,
       crp_mg_l, tbil_paired_val, redflag_note, discharge_summary_raw, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insProph = db.prepare(`INSERT INTO post_kasai_prophylaxis_logs
      (profile_key, course_kind, title, regimen_text, start_date, end_date, adherence_pct,
       daily_calorie_kcal_kg, status_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insLab = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insPortal = db.prepare(`INSERT INTO portal_hypertension_screens
      (profile_key, screened_on, track_kind, spleen_below_rib_cm, portal_vein_vel_cms, plt_count,
       varices_screen_level, ultrasound_echo_note, endoscopy_verbatim_note, diet_precaution_note, next_due_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insPeld = db.prepare(`INSERT INTO peld_transplant_checklists
      (profile_key, entry_kind, item_name, material_status, storage_where, tbil_val, inr_val, alb_val, peld_raw_record, logged_on, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insGrowth = db.prepare(`INSERT INTO growth_nutrition_logs
      (profile_key, measured_on, height_mode, height_cm, weight_kg, haz_zscore, waz_zscore,
       daily_calorie_kcal_kg, vit_25ohd_ng_ml, vit_a_umol_l, vit_e_mg_l, mct_feeding_note, vitamin_adek_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insMed = db.prepare(`INSERT INTO meds
      (profile_key, name, schedule_text, since_on, note, is_private, ver)
      VALUES (?,?,?,?,?,?,1)`)
    const insVisit = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,1)`)
    const insFeel = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)
    const insReport = db.prepare(`INSERT INTO reports
      (profile_key, report_key, title, kind, reported_on, source_state, key_finding, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,1,?)`)
    const insDoc = db.prepare(`INSERT INTO documents
      (profile_key, name, doc_type, doc_date, state, file_path, is_private, created_on)
      VALUES (?,?,?,?,?,?,?,?)`)
    const insHosp = db.prepare(`INSERT INTO hospitals
      (profile_key, name, dept, contact, ver, created_on)
      VALUES (?,?,?,?,?,?)`)
    const insTrial = db.prepare(`INSERT OR REPLACE INTO trials_matches
      (profile_key, nct_id, record_id, snapshot_date, tier_label, matched_count, checked_count, unknown_count,
       evidence_json, status_note, is_saved, user_track_state, saved_on, note)
      VALUES (?,?,?,?,?,?,?,?,?,?,1,'准备问',?,NULL)`)
    const insFact = db.prepare(`INSERT OR REPLACE INTO profile_facts
      (profile_key, fact_key, fact_value, fact_date, is_private, ver)
      VALUES (?,?,?,?,0,1)`)

    const groups = Array.isArray(seed.METRIC_GROUPS) && seed.METRIC_GROUPS.length ? seed.METRIC_GROUPS : DEFAULT_METRIC_GROUPS

    for (const p of seed.profiles || []) {
      const dashKeys = Array.isArray(p.dashKeys) && p.dashKeys.length
        ? p.dashKeys
        : ['INFANT_STOOL_CARD_GRADE', 'TBIL', 'CHOLANGITIS_FLARE_GRADE', 'PORTAL_VARICES_RISK_GRADE']
      insSubject.run(
        p.id, p.name, p.ageYears ?? null, p.tag ?? null, p.headline ?? null,
        p.anchorDate ?? null, p.anchorLabel ?? null, p.actionPlan ?? null,
        JSON.stringify(dashKeys), seed.TODAY, p.isDemo ? 1 : 0,
      )
      groups.forEach((g, idx) => insGroupTitle.run(p.id, g.key, g.title, idx))

      if (p.kasaiRecord) {
        const kr = p.kasaiRecord
        insKasai.run(
          p.id, kr.bornDate ?? null, kr.dxDate ?? null, kr.kasaiDate ?? null, kr.kasaiAgeDays ?? null,
          kr.cholangiographyVerbatim ?? null, kr.biliaryDrainageNote ?? null, kr.postKasaiMilestoneNote ?? null,
          kr.caregiverProxyText ?? null, kr.reportOrg ?? null, kr.reportRef ?? null, seed.TODAY,
        )
        if (kr.kasaiAgeDays != null) insFact.run(p.id, 'kasai_age_days', String(kr.kasaiAgeDays), kr.kasaiDate || seed.TODAY)
      }
      for (const sc of p.stoolColorLogs || []) {
        insStool.run(
          p.id, sc.observedOn, sc.stoolCardNum, sc.dailyStoolCount ?? null, sc.yellowStoolRatio ?? null,
          sc.photoState ?? '无照片', sc.observerRole ?? '家长', sc.tbilPairedVal ?? null, sc.stoolNote ?? null, seed.TODAY,
        )
      }
      for (const ch of p.cholangitisEpisodes || []) {
        insChol.run(
          p.id, ch.episodeOn, ch.dischargeOn ?? null, ch.peakTempC ?? null, ch.stoolCardNum ?? null,
          ch.cholangitisFlareLevel ?? null, ch.crpMgL ?? null, ch.tbilPairedVal ?? null,
          ch.redflagNote ?? null, ch.dischargeSummaryRaw ?? null, ch.org ?? null, ch.note ?? null, seed.TODAY,
        )
      }
      for (const t of p.treatments || []) {
        insProph.run(
          p.id, t.courseKind, t.title, t.regimenText ?? null, t.startDate, t.endDate ?? null,
          t.adherencePct ?? null, t.dailyCalorieKcalKg ?? null, t.statusText ?? null,
          t.org ?? null, t.note ?? null, seed.TODAY,
        )
      }
      for (const l of p.labs || []) {
        insLab.run(
          p.id, l.metricKey, l.date ?? null, l.carePhase ?? null, l.value ?? null, l.valueText ?? null,
          l.unit ?? null, l.refLow ?? null, l.refHigh ?? null, l.method ?? null,
          l.org ?? null, l.reportId ?? null, l.private ? 1 : 0, l.note ?? null,
        )
      }
      for (const ph of p.portalHypertensionScreens || []) {
        insPortal.run(
          p.id, ph.screenedOn, ph.trackKind || 'ultrasound', ph.spleenBelowRibCm ?? null,
          ph.portalVeinVelCms ?? null, ph.pltCount ?? null, ph.varicesScreenLevel ?? null,
          ph.ultrasoundEchoNote ?? null, ph.endoscopyVerbatimNote ?? null, ph.dietPrecautionNote ?? null,
          ph.nextDueNote ?? null, ph.org ?? null, ph.note ?? null, ph.private ? 1 : 0,
        )
      }
      for (const pc of p.peldTransplantChecklists || []) {
        insPeld.run(
          p.id, pc.entryKind || 'transplant_material', pc.itemName, pc.materialStatus ?? null,
          pc.storageWhere ?? null, pc.tbilVal ?? null, pc.inrVal ?? null, pc.albVal ?? null,
          pc.peldRawRecord ?? null, pc.loggedOn ?? null, pc.note ?? null, pc.private ? 1 : 0,
        )
      }
      for (const gn of p.growthNutritionLogs || []) {
        insGrowth.run(
          p.id, gn.measuredOn, gn.heightMode || '卧位身长（2岁前独立可比组）', gn.heightCm ?? null,
          gn.weightKg ?? null, gn.hazZscore ?? null, gn.wazZscore ?? null, gn.dailyCalorieKcalKg ?? null,
          gn.vit25ohdNgMl ?? null, gn.vitAUmolL ?? null, gn.vitEMgL ?? null,
          gn.mctFeedingNote ?? null, gn.vitaminAdekNote ?? null, gn.org ?? null, gn.note ?? null, gn.private ? 1 : 0,
        )
      }
      for (const m of p.meds || []) {
        insMed.run(p.id, m.name, m.schedule ?? null, m.since ?? null, m.note ?? null, m.private ? 1 : 0)
      }
      for (const v of p.visitPrep || []) {
        insVisit.run(
          p.id, v.kind || 'question', v.content, v.sourceRef ?? null,
          v.selectedForExport === false ? 0 : 1, v.addedOn ?? seed.TODAY, v.answeredOn ?? null, v.private ? 1 : 0,
        )
      }
      for (const f of p.feelings || []) {
        insFeel.run(p.id, f.kind || 'feel', f.notedOn, f.topic ?? null, f.body, f.author ?? '代记家长', f.private === false ? 0 : 1)
      }
      for (const r of p.reports || []) {
        insReport.run(p.id, r.reportKey ?? null, r.title, r.kind ?? null, r.reportedOn ?? null, r.sourceState ?? '原件已登记', r.keyFinding ?? null, r.private ? 1 : 0, seed.TODAY)
      }
      for (const d of p.docs || []) {
        insDoc.run(p.id, d.name, d.docType ?? null, d.docDate ?? null, d.state ?? '已登记', d.filePath ?? null, d.private ? 1 : 0, seed.TODAY)
      }
      for (const h of p.hospitals || []) {
        insHosp.run(p.id, h.name, h.dept ?? null, h.contact ?? null, 1, seed.TODAY)
      }
      for (const tr of p.savedTrials || []) {
        insTrial.run(
          p.id, tr.nctId, tr.recordId || `CTGOV:${tr.nctId}`, seed.TODAY,
          tr.tierLabel || '字段都对得上', tr.matchedCount ?? 3, tr.checkedCount ?? 3, tr.unknownCount ?? 1,
          JSON.stringify(tr.evidence || []), tr.statusNote || '登记状态，未核实', seed.TODAY,
        )
      }
    }

    db.exec('COMMIT')
    return { skipped: false, profiles: (seed.profiles || []).length }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function readMetricDefs(db) {
  return db.prepare('SELECT * FROM metric_defs ORDER BY ord, rowid').all().map((r) => ({
    key: r.key,
    title: r.title,
    category: r.category,
    unit: r.unit,
    decimals: r.decimals,
    chartMode: r.chart_mode,
    discrete: r.chart_mode === 'dots' || r.chart_mode === 'discrete_node',
    changeMode: r.change_mode,
    color: r.color,
    ctcaeTerm: r.ctcae_term,
    note: r.note,
  }))
}

export function readMetricGroups(db) {
  const rows = db.prepare('SELECT DISTINCT category, title, ord FROM metric_group_titles ORDER BY ord, rowid').all()
  if (!rows.length) return DEFAULT_METRIC_GROUPS
  const seen = new Set()
  const out = []
  for (const r of rows) {
    if (seen.has(r.category)) continue
    seen.add(r.category)
    out.push({ key: r.category, title: r.title })
  }
  return out
}

export function readSubject(db, profileKey) {
  const s = db.prepare('SELECT * FROM subjects WHERE profile_key = ?').get(profileKey)
  if (!s) return null
  const parseJson = (str, fallback) => { try { return str ? JSON.parse(str) : fallback } catch { return fallback } }
  const krRow = db.prepare('SELECT * FROM kasai_perioperative_records WHERE profile_key = ? ORDER BY rowid DESC LIMIT 1').get(profileKey)
  const kasaiRecord = krRow ? {
    bornDate: krRow.born_date,
    dxDate: krRow.dx_date,
    kasaiDate: krRow.kasai_date,
    kasaiAgeDays: krRow.kasai_age_days,
    cholangiographyVerbatim: krRow.cholangiography_verbatim,
    biliaryDrainageNote: krRow.biliary_drainage_note,
    postKasaiMilestoneNote: krRow.post_kasai_milestone_note,
    caregiverProxyText: krRow.caregiver_proxy_text,
    reportOrg: krRow.report_org,
    reportRef: krRow.report_ref,
  } : null

  const stoolColorLogs = db.prepare('SELECT * FROM stool_color_logs WHERE profile_key = ? ORDER BY observed_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    observedOn: r.observed_on,
    stoolCardNum: r.stool_card_num,
    dailyStoolCount: r.daily_stool_count,
    yellowStoolRatio: r.yellow_stool_ratio,
    photoState: r.photo_state,
    observerRole: r.observer_role,
    tbilPairedVal: r.tbil_paired_val,
    stoolNote: r.stool_note,
    private: Boolean(r.is_private),
  }))

  const cholangitisEpisodes = db.prepare('SELECT * FROM cholangitis_episodes WHERE profile_key = ? ORDER BY episode_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    episodeOn: r.episode_on,
    dischargeOn: r.discharge_on,
    peakTempC: r.peak_temp_c,
    stoolCardNum: r.stool_card_num,
    cholangitisFlareLevel: r.cholangitis_flare_level,
    crpMgL: r.crp_mg_l,
    tbilPairedVal: r.tbil_paired_val,
    redflagNote: r.redflag_note,
    dischargeSummaryRaw: r.discharge_summary_raw,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const treatments = db.prepare('SELECT * FROM post_kasai_prophylaxis_logs WHERE profile_key = ? ORDER BY start_date, rowid').all(profileKey).map((r) => ({
    id: r.id,
    courseKind: r.course_kind,
    title: r.title,
    regimenText: r.regimen_text,
    startDate: r.start_date,
    endDate: r.end_date,
    adherencePct: r.adherence_pct,
    dailyCalorieKcalKg: r.daily_calorie_kcal_kg,
    statusText: r.status_text,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const labs = db.prepare('SELECT * FROM lab_results WHERE profile_key = ? ORDER BY measured_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    metricKey: r.metric_key,
    date: r.measured_on,
    carePhase: r.care_phase,
    value: r.value,
    valueText: r.value_text,
    unit: r.unit,
    refLow: r.ref_low,
    refHigh: r.ref_high,
    method: r.method,
    org: r.org,
    reportId: r.report_id,
    private: Boolean(r.is_private),
    note: r.note,
  }))

  const portalHypertensionScreens = db.prepare('SELECT * FROM portal_hypertension_screens WHERE profile_key = ? ORDER BY screened_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    screenedOn: r.screened_on,
    trackKind: r.track_kind,
    spleenBelowRibCm: r.spleen_below_rib_cm,
    portalVeinVelCms: r.portal_vein_vel_cms,
    pltCount: r.plt_count,
    varicesScreenLevel: r.varices_screen_level,
    ultrasoundEchoNote: r.ultrasound_echo_note,
    endoscopyVerbatimNote: r.endoscopy_verbatim_note,
    dietPrecautionNote: r.diet_precaution_note,
    nextDueNote: r.next_due_note,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const peldTransplantChecklists = db.prepare('SELECT * FROM peld_transplant_checklists WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    entryKind: r.entry_kind,
    itemName: r.item_name,
    materialStatus: r.material_status,
    storageWhere: r.storage_where,
    tbilVal: r.tbil_val,
    inrVal: r.inr_val,
    albVal: r.alb_val,
    peldRawRecord: r.peld_raw_record,
    loggedOn: r.logged_on,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const growthNutritionLogs = db.prepare('SELECT * FROM growth_nutrition_logs WHERE profile_key = ? ORDER BY measured_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    measuredOn: r.measured_on,
    heightMode: r.height_mode,
    heightCm: r.height_cm,
    weightKg: r.weight_kg,
    hazZscore: r.haz_zscore,
    wazZscore: r.waz_zscore,
    dailyCalorieKcalKg: r.daily_calorie_kcal_kg,
    vit25ohdNgMl: r.vit_25ohd_ng_ml,
    vitAUmolL: r.vit_a_umol_l,
    vitEMgL: r.vit_e_mg_l,
    mctFeedingNote: r.mct_feeding_note,
    vitaminAdekNote: r.vitamin_adek_note,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const meds = db.prepare('SELECT * FROM meds WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    schedule: r.schedule_text,
    since: r.since_on,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const visitPrep = db.prepare('SELECT * FROM visit_prep_items WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    kind: r.item_kind,
    content: r.content,
    sourceRef: r.source_ref,
    selectedForExport: Boolean(r.selected_for_export),
    addedOn: r.added_on,
    answeredOn: r.answered_on,
    private: Boolean(r.is_private),
  }))

  const feelings = db.prepare('SELECT * FROM feelings_logs WHERE profile_key = ? ORDER BY noted_on DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    kind: r.kind,
    notedOn: r.noted_on,
    topic: r.topic,
    body: r.body,
    author: r.author,
    private: Boolean(r.is_private),
  }))

  const reports = db.prepare('SELECT * FROM reports WHERE profile_key = ? ORDER BY reported_on DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    reportKey: r.report_key,
    title: r.title,
    kind: r.kind,
    reportedOn: r.reported_on,
    sourceState: r.source_state,
    keyFinding: r.key_finding,
    private: Boolean(r.is_private),
  }))

  const docs = db.prepare('SELECT * FROM documents WHERE profile_key = ? ORDER BY doc_date DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    docType: r.doc_type,
    docDate: r.doc_date,
    state: r.state,
    filePath: r.file_path,
    private: Boolean(r.is_private),
  }))

  const hospitals = db.prepare('SELECT * FROM hospitals WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    dept: r.dept,
    contact: r.contact,
  }))

  const savedTrials = db.prepare('SELECT * FROM trials_matches WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    nctId: r.nct_id,
    recordId: r.record_id,
    snapshotDate: r.snapshot_date,
    tierLabel: r.tier_label,
    matchedCount: r.matched_count,
    checkedCount: r.checked_count,
    unknownCount: r.unknown_count,
    evidence: parseJson(r.evidence_json, []),
    statusNote: r.status_note,
    userTrackState: r.user_track_state,
    savedOn: r.saved_on,
  }))

  const profile = {
    id: s.profile_key,
    name: s.name,
    ageYears: s.age_years,
    tag: s.meta || '',
    headline: s.headline || '',
    anchorDate: s.anchor_date,
    anchorLabel: s.anchor_label || '',
    actionPlan: s.action_plan,
    dashKeys: parseJson(s.dash_keys, ['INFANT_STOOL_CARD_GRADE', 'TBIL', 'CHOLANGITIS_FLARE_GRADE', 'PORTAL_VARICES_RISK_GRADE']),
    isDemo: Boolean(s.is_demo),
    kasaiRecord,
    stoolColorLogs,
    cholangitisEpisodes,
    treatments,
    labs,
    portalHypertensionScreens,
    peldTransplantChecklists,
    growthNutritionLogs,
    meds,
    visitPrep,
    feelings,
    reports,
    docs,
    hospitals,
    savedTrials,
  }
  profile.privateCount = countPrivateRecords(profile)
  return profile
}

export function readBootstrap(db) {
  const keys = db.prepare('SELECT profile_key FROM subjects ORDER BY is_demo DESC, rowid ASC').all().map((r) => r.profile_key)
  const profiles = keys.map((k) => readSubject(db, k)).filter(Boolean)
  const seed = (() => { try { return loadDemoSeed() } catch { return { TODAY: '2026-11-28' } } })()
  return {
    TODAY: seed.TODAY || '2026-11-28',
    METRIC_DEFS: readMetricDefs(db),
    METRIC_GROUPS: readMetricGroups(db),
    profiles,
  }
}

export function bootstrapForExit(db, exit = 'export') {
  const raw = readBootstrap(db)
  if (exit === 'raw') return raw
  return stripPrivateFromBootstrap(raw)
}

export function readDerivedStatus(db, profileKey, today = '2026-11-28') {
  const p = readSubject(db, profileKey)
  if (!p) return null
  const publicLabs = filterPublicRecords(p.labs)
  const latestByKey = {}
  for (const l of publicLabs) latestByKey[l.metricKey] = l
  const anchorDays = p.anchorDate ? Math.round((Date.parse(today + 'T00:00:00') - Date.parse(p.anchorDate + 'T00:00:00')) / 86400000) : null
  return {
    profileKey: p.id,
    name: p.name,
    anchorDate: p.anchorDate,
    anchorDays,
    privateCount: countPrivateRecords(p),
    latest: latestByKey,
  }
}

export function listSubjects(db) {
  return db.prepare('SELECT profile_key, name, age_years, meta, is_demo, created_on FROM subjects ORDER BY is_demo DESC, rowid ASC').all()
}

export function createSubject(db, input = {}) {
  const name = String(input.name || '').trim()
  if (!name) throw new Error('患儿姓名/称呼不能为空')
  const key = String(input.profileKey || ('biliary-atresia-' + Date.now().toString(36))).replace(/[^a-zA-Z0-9_-]/g, '')
  const today = new Date().toISOString().slice(0, 10)
  const ageYears = input.ageYears != null && input.ageYears !== '' ? Number(input.ageYears) : null
  const meta = String(input.meta || input.tag || '新建先天性胆道闭锁（BA）家长代记随访档案').trim()
  const headline = String(input.headline || `${name} 的本机家长代记随访档案，可陆续登记婴儿大便比色卡 1–7 号、Kasai 手术日龄与退黄生化、术后胆管炎观察、门脉高压/PELD 要素及生长 Z-score。`).trim()
  const anchorDate = input.anchorDate ? String(input.anchorDate).trim() : today
  const anchorLabel = String(input.anchorLabel || 'Kasai 手术或建档随访起点').trim()

  db.prepare(`INSERT INTO subjects
    (profile_key, name, age_years, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
    VALUES (?,?,?,?,?,?,?,NULL,?,?,0)`)
    .run(key, name, Number.isFinite(ageYears) ? ageYears : null, meta, headline, anchorDate, anchorLabel, JSON.stringify(['INFANT_STOOL_CARD_GRADE', 'TBIL', 'CHOLANGITIS_FLARE_GRADE', 'PORTAL_VARICES_RISK_GRADE']), today)

  const insGroupTitle = db.prepare('INSERT OR REPLACE INTO metric_group_titles (profile_key, category, title, ord) VALUES (?,?,?,?)')
  DEFAULT_METRIC_GROUPS.forEach((g, idx) => insGroupTitle.run(key, g.key, g.title, idx))

  if (input.kasaiDate || input.kasaiAgeDays != null || input.caregiverProxyText || input.cholangiographyVerbatim) {
    db.prepare(`INSERT INTO kasai_perioperative_records
      (profile_key, born_date, dx_date, kasai_date, kasai_age_days, cholangiography_verbatim, caregiver_proxy_text, created_on)
      VALUES (?,?,?,?,?,?,?,?)`)
      .run(
        key, input.bornDate ?? null, input.dxDate ?? null, input.kasaiDate ?? anchorDate,
        input.kasaiAgeDays != null && input.kasaiAgeDays !== '' ? Number(input.kasaiAgeDays) : null,
        input.cholangiographyVerbatim ?? null, input.caregiverProxyText ?? null, today,
      )
  }
  return { ok: true, profileKey: key, profile: readSubject(db, key) }
}

export function deleteSubject(db, profileKey) {
  const key = String(profileKey || '').trim()
  if (!key) throw new Error('缺少 profileKey')
  const row = db.prepare('SELECT is_demo FROM subjects WHERE profile_key = ?').get(key)
  if (!row) throw new Error('档案不存在：' + key)
  db.exec('BEGIN')
  try {
    for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(key)
    const batches = db.prepare('SELECT id FROM import_batches WHERE profile_key = ?').all(key).map((b) => b.id)
    for (const bid of batches) {
      db.prepare('DELETE FROM import_conflicts WHERE batch_id = ?').run(bid)
      db.prepare('DELETE FROM import_candidates WHERE batch_id = ?').run(bid)
    }
    db.prepare('DELETE FROM import_batches WHERE profile_key = ?').run(key)
    db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(key)
    db.exec('COMMIT')
    return { ok: true, deleted: key }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function saveHospital(db, input = {}) {
  const key = String(input.profileKey || '').trim()
  const name = String(input.name || '').trim()
  if (!key || !name) throw new Error('缺少 profileKey 或医院名称')
  const today = new Date().toISOString().slice(0, 10)
  const info = db.prepare('INSERT INTO hospitals (profile_key, name, dept, contact, ver, created_on) VALUES (?,?,?,?,1,?)')
    .run(key, name, input.dept ? String(input.dept).trim() : null, input.contact ? String(input.contact).trim() : null, today)
  return { ok: true, id: Number(info.lastInsertRowid) }
}

export function addRecord(db, input = {}) {
  const kind = String(input.kind || '').trim()
  const key = String(input.profileKey || '').trim()
  const p = input.payload || {}
  if (!key) throw new Error('缺少 profileKey')
  if (!db.prepare('SELECT 1 FROM subjects WHERE profile_key = ?').get(key)) throw new Error('档案不存在：' + key)
  const today = new Date().toISOString().slice(0, 10)

  if (kind === 'lab') {
    const metricKey = String(p.metricKey || '').trim()
    if (!metricKey) throw new Error('缺少指标代码 metricKey')
    const val = p.value !== undefined && p.value !== null && p.value !== '' ? Number(p.value) : null
    const info = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, metricKey, p.date || today, p.carePhase || '术后随访',
        Number.isFinite(val) ? val : null, p.valueText ?? null, p.unit ?? null,
        p.refLow != null ? Number(p.refLow) : null, p.refHigh != null ? Number(p.refHigh) : null,
        p.method || '手工登记', p.org || '家长代记', p.reportId ?? null, p.private ? 1 : 0, p.note ?? null,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'treatment' || kind === 'prophylaxis') {
    const title = String(p.title || '').trim()
    if (!title) throw new Error('术后用药或营养方案名称不能为空')
    const info = db.prepare(`INSERT INTO post_kasai_prophylaxis_logs
      (profile_key, course_kind, title, regimen_text, start_date, end_date, adherence_pct, daily_calorie_kcal_kg, status_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.courseKind || 'other', title, p.regimenText ?? null, p.startDate || today,
        p.endDate || null, p.adherencePct != null && p.adherencePct !== '' ? Number(p.adherencePct) : null,
        p.dailyCalorieKcalKg != null && p.dailyCalorieKcalKg !== '' ? Number(p.dailyCalorieKcalKg) : null,
        p.statusText || '在用中', p.org ?? null, p.note ?? null, p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'stool_color') {
    const info = db.prepare(`INSERT INTO stool_color_logs
      (profile_key, observed_on, stool_card_num, daily_stool_count, yellow_stool_ratio, photo_state, observer_role, tbil_paired_val, stool_note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.observedOn || today, Number(p.stoolCardNum || 5),
        p.dailyStoolCount != null && p.dailyStoolCount !== '' ? Number(p.dailyStoolCount) : null,
        p.yellowStoolRatio != null && p.yellowStoolRatio !== '' ? Number(p.yellowStoolRatio) : null,
        p.photoState || '无照片', p.observerRole || '家长',
        p.tbilPairedVal != null && p.tbilPairedVal !== '' ? Number(p.tbilPairedVal) : null,
        p.stoolNote ?? null, p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'cholangitis') {
    const info = db.prepare(`INSERT INTO cholangitis_episodes
      (profile_key, episode_on, discharge_on, peak_temp_c, stool_card_num, cholangitis_flare_level, crp_mg_l, tbil_paired_val, redflag_note, discharge_summary_raw, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.episodeOn || today, p.dischargeOn ?? null,
        p.peakTempC != null && p.peakTempC !== '' ? Number(p.peakTempC) : null,
        p.stoolCardNum != null && p.stoolCardNum !== '' ? Number(p.stoolCardNum) : null,
        p.cholangitisFlareLevel != null && p.cholangitisFlareLevel !== '' ? Number(p.cholangitisFlareLevel) : null,
        p.crpMgL != null && p.crpMgL !== '' ? Number(p.crpMgL) : null,
        p.tbilPairedVal != null && p.tbilPairedVal !== '' ? Number(p.tbilPairedVal) : null,
        p.redflagNote ?? null, p.dischargeSummaryRaw ?? null, p.org || '家长代记', p.note ?? null, p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'portal_htn') {
    const info = db.prepare(`INSERT INTO portal_hypertension_screens
      (profile_key, screened_on, track_kind, spleen_below_rib_cm, portal_vein_vel_cms, plt_count, varices_screen_level, ultrasound_echo_note, endoscopy_verbatim_note, diet_precaution_note, next_due_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.screenedOn || today, p.trackKind || 'ultrasound',
        p.spleenBelowRibCm != null && p.spleenBelowRibCm !== '' ? Number(p.spleenBelowRibCm) : null,
        p.portalVeinVelCms != null && p.portalVeinVelCms !== '' ? Number(p.portalVeinVelCms) : null,
        p.pltCount != null && p.pltCount !== '' ? Number(p.pltCount) : null,
        p.varicesScreenLevel != null && p.varicesScreenLevel !== '' ? Number(p.varicesScreenLevel) : null,
        p.ultrasoundEchoNote ?? null, p.endoscopyVerbatimNote ?? null, p.dietPrecautionNote ?? null,
        p.nextDueNote ?? null, p.org || '家长代记', p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'peld_checklist') {
    const itemName = String(p.itemName || '').trim()
    if (!itemName) throw new Error('材料或快照名称不能为空')
    const info = db.prepare(`INSERT INTO peld_transplant_checklists
      (profile_key, entry_kind, item_name, material_status, storage_where, tbil_val, inr_val, alb_val, peld_raw_record, logged_on, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.entryKind || 'transplant_material', itemName, p.materialStatus || '待补',
        p.storageWhere ?? null,
        p.tbilVal != null && p.tbilVal !== '' ? Number(p.tbilVal) : null,
        p.inrVal != null && p.inrVal !== '' ? Number(p.inrVal) : null,
        p.albVal != null && p.albVal !== '' ? Number(p.albVal) : null,
        p.peldRawRecord != null && p.peldRawRecord !== '' ? Number(p.peldRawRecord) : null,
        p.loggedOn || today, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'growth_nutrition') {
    const info = db.prepare(`INSERT INTO growth_nutrition_logs
      (profile_key, measured_on, height_mode, height_cm, weight_kg, haz_zscore, waz_zscore, daily_calorie_kcal_kg, vit_25ohd_ng_ml, vit_a_umol_l, vit_e_mg_l, mct_feeding_note, vitamin_adek_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.measuredOn || today, p.heightMode || '卧位身长（2岁前独立可比组）',
        p.heightCm != null && p.heightCm !== '' ? Number(p.heightCm) : null,
        p.weightKg != null && p.weightKg !== '' ? Number(p.weightKg) : null,
        p.hazZscore != null && p.hazZscore !== '' ? Number(p.hazZscore) : null,
        p.wazZscore != null && p.wazZscore !== '' ? Number(p.wazZscore) : null,
        p.dailyCalorieKcalKg != null && p.dailyCalorieKcalKg !== '' ? Number(p.dailyCalorieKcalKg) : null,
        p.vit25ohdNgMl != null && p.vit25ohdNgMl !== '' ? Number(p.vit25ohdNgMl) : null,
        p.vitAUmolL != null && p.vitAUmolL !== '' ? Number(p.vitAUmolL) : null,
        p.vitEMgL != null && p.vitEMgL !== '' ? Number(p.vitEMgL) : null,
        p.mctFeedingNote ?? null, p.vitaminAdekNote ?? null, p.org || '家长代记', p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'visit_prep') {
    const content = String(p.content || '').trim()
    if (!content) throw new Error('复诊问题或随访节点内容不能为空')
    const info = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,1,?,NULL,?,1)`)
      .run(key, p.itemKind || 'question', content, p.sourceRef ?? null, p.addedOn || today, p.private ? 1 : 0)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'feeling') {
    const body = String(p.body || '').trim()
    if (!body) throw new Error('感受内容不能为空')
    const info = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)
      .run(key, p.kind || 'feel', p.notedOn || today, p.topic ?? null, body, p.author || '代记家长', p.private === false ? 0 : 1)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'med') {
    const name = String(p.name || '').trim()
    if (!name) throw new Error('药物名称不能为空')
    const info = db.prepare('INSERT INTO meds (profile_key, name, schedule_text, since_on, note, is_private, ver) VALUES (?,?,?,?,?,?,1)')
      .run(key, name, p.schedule ?? null, p.since || today, p.note ?? null, p.private ? 1 : 0)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'doc') {
    const name = String(p.name || '').trim()
    if (!name) throw new Error('资料名称不能为空')
    const info = db.prepare('INSERT INTO documents (profile_key, name, doc_type, doc_date, state, file_path, is_private, created_on) VALUES (?,?,?,?,?,?,?,?)')
      .run(key, name, p.docType || '检查报告原件', p.docDate || today, p.state || '已登记', p.filePath ?? null, p.private ? 1 : 0, today)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  throw new Error('未知记录类型：' + kind)
}

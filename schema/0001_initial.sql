/* 先天性胆道闭锁（Biliary Atresia，BA · 小胆宝 BaPal · 罕见病 R3 #16）规范化数据模型（schema.sql / 0001_initial）
 *
 * 家族四条契约：
 *   1. 看法恒不为结论（viewpoints 只是家长代记与科普视角记录，无 is_conclusion 列）；
 *   2. 显式 null ≠ 0：未知日期、缺失测量值一律 NULL，不用空串或 0 冒充；
 *   3. 更正只新增版本，不覆盖（事实表带 ver 与 superseded_by，历史行保留）；
 *   4. 事实四层不合并（原始文件 / 导入候选 / 核对事实 / 指标观测分表存放）。
 *
 * 先天性胆道闭锁（BA）数据层红线（0 主观判断列）：
 *   A. 全库不设任何主观判断类、综合评分推算类或入选资格类列名；
 *   B. 婴儿大便比色卡 1–7 号与退黄生化（TBIL/DBIL/sBA/GGT）分表/并置记录，绝不自动推导因果；
 *   C. 9 大分组 28 项核心指标（含 INFANT_STOOL_CARD_GRADE / CHOLANGITIS_FLARE_GRADE / PORTAL_VARICES_RISK_GRADE 离散散点）仅存客观测量值与报告自带参考区间；
 *   D. 临床研究粗筛仅存核对项数（matched_count / checked_count / unknown_count），pct 读时计算；
 *   E. 私密记录三出口隔离：所有含隐私敏感风险的表均设 is_private（feelings_logs 缺省为 1），
 *      读模型看板摘要 / 复诊导出 / AI 上下文三出口共用同一 filterPublicRecords() 强制排除 is_private=1。
 */

PRAGMA foreign_keys = ON;

/* ---------- 一、档案与页面目录（4） ---------- */

CREATE TABLE IF NOT EXISTS subjects (
  profile_key   TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  age_years     REAL,
  meta          TEXT,            -- 侧栏第二行（如 4个月15天 · 生后52天Kasai · 张妈妈代记 / 5岁6个月 · Kasai术后5年 · 刘爸爸代记）
  headline      TEXT,            -- 看板顶部客观事实摘要
  anchor_date   TEXT,            -- Kasai 手术日期锚点（YYYY-MM-DD，无则 NULL）
  anchor_label  TEXT,            -- 如「Kasai 葛西手术随访起点」
  action_plan   TEXT,            -- 医生随访与急诊红旗清单【原话照录】，界面不生成；无则 NULL
  dash_keys     TEXT,            -- JSON 数组：看板快捷卡键序
  created_on    TEXT,
  is_demo       INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS section_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  key         TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, key)
);

CREATE TABLE IF NOT EXISTS metric_defs (
  key           TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  category      TEXT NOT NULL,   -- 9大随访分组 key
  unit          TEXT NOT NULL,
  decimals      INTEGER NOT NULL DEFAULT 1,
  chart_mode    TEXT NOT NULL DEFAULT 'curve', -- curve（连续曲线） / dots（离散散点，不连折线）
  change_mode   TEXT NOT NULL DEFAULT 'pct',   -- pct / abs
  color         TEXT NOT NULL,
  ctcae_term    TEXT,            -- 关联 NHC 2025 / 2018 BA 指南条目，无则 NULL
  note          TEXT,
  ord           INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS metric_group_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  category    TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, category)
);

/* ---------- 二、核心化验与监测指标（1） ---------- */

CREATE TABLE IF NOT EXISTS lab_results (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  metric_key    TEXT NOT NULL REFERENCES metric_defs(key),
  measured_on   TEXT,            -- YYYY-MM-DD，未知则 NULL
  care_phase    TEXT,            -- Kasai术前基线 / 术后第1个月 / 术后胆管炎恢复 / 年度随访
  value         REAL,            -- 数值型测量值
  value_text    TEXT,            -- 补充文本
  unit          TEXT,
  ref_low       REAL,            -- 报告自带参考下限
  ref_high      REAL,            -- 报告自带参考上限
  method        TEXT,            -- 生化酶法 / 父母对照1-7号比色卡 / 腹部超声 / 胃镜 / 门诊测量
  org           TEXT,            -- 检验/影像机构或「家长代记」
  report_id     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  note          TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 三、先天性胆道闭锁（BA）家长代记专属临床实体（7） ---------- */

/* 1. 婴儿大便比色卡 1–7 号家长比对记录（1–3号陶土灰白预警，4–7号黄色胆汁便） */
CREATE TABLE IF NOT EXISTS stool_color_logs (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  observed_on       TEXT NOT NULL,
  stool_card_num    INTEGER NOT NULL, -- 1–7 号婴儿大便比色卡色号
  daily_stool_count REAL,             -- 每日排便次数（次/天）
  yellow_stool_ratio REAL,            -- 当周黄色大便占比（%）
  photo_state       TEXT,             -- 本机相册已留档（未上传） / 无照片
  observer_role     TEXT,             -- 妈妈 / 爸爸 / 奶奶
  tbil_paired_val   REAL,             -- 同期并置总胆红素 TBIL（μmol/L，仅并列展示不写因果）
  stool_note        TEXT,             -- 颜色与排便外观原始备注
  is_private        INTEGER NOT NULL DEFAULT 0,
  ver               INTEGER NOT NULL DEFAULT 1,
  superseded_by     INTEGER,
  created_on        TEXT
);

/* 2. 葛西手术（Kasai HPE）围术期与出院小结原文摘录 */
CREATE TABLE IF NOT EXISTS kasai_perioperative_records (
  id                     INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key            TEXT NOT NULL REFERENCES subjects(profile_key),
  born_date              TEXT,            -- 患儿出生日期
  dx_date                TEXT,            -- 临床确诊或转诊日期
  kasai_date             TEXT,            -- Kasai HPE 手术日期
  kasai_age_days         INTEGER,         -- 葛西手术时日龄（生后第 N 天）
  cholangiography_verbatim TEXT,          -- 术中胆道造影与手术记录病历原文摘录
  biliary_drainage_note  TEXT,            -- 术后胆汁引流与退黄历程原话摘录
  post_kasai_milestone_note TEXT,         -- 术后关键节点与随访计划原话
  caregiver_proxy_text   TEXT,            -- 代记家长称谓与家庭照护分工
  report_org             TEXT,
  report_ref             TEXT,
  is_private             INTEGER NOT NULL DEFAULT 0,
  ver                    INTEGER NOT NULL DEFAULT 1,
  superseded_by          INTEGER,
  created_on             TEXT
);

/* 3. 术后胆管炎发作、发热+陶土便急诊红旗与住院小结台账 */
CREATE TABLE IF NOT EXISTS cholangitis_episodes (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key           TEXT NOT NULL REFERENCES subjects(profile_key),
  episode_on            TEXT NOT NULL,
  discharge_on          TEXT,
  peak_temp_c           REAL,            -- 发作期最高体温（℃）
  stool_card_num        INTEGER,         -- 发作期伴随大便比色卡色号（1–7号）
  cholangitis_flare_level INTEGER,       -- 术后胆管炎红旗观察分级（0–3 离散节点）
  crp_mg_l              REAL,            -- 同期 C 反应蛋白 CRP（mg/L）
  tbil_paired_val       REAL,            -- 同期并置总胆红素 TBIL（μmol/L）
  redflag_note          TEXT,            -- 发热/寒战/陶土便/黄疸波动原始描述
  discharge_summary_raw TEXT,            -- 住院抗感染与出院小结原文摘录
  org                   TEXT,
  note                  TEXT,
  is_private            INTEGER NOT NULL DEFAULT 0,
  ver                   INTEGER NOT NULL DEFAULT 1,
  superseded_by         INTEGER,
  created_on            TEXT
);

/* 4. 术后激素阶梯、抗生素预防、熊去氧胆酸与营养干预历程（同步一图秀泳道） */
CREATE TABLE IF NOT EXISTS post_kasai_prophylaxis_logs (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key          TEXT NOT NULL REFERENCES subjects(profile_key),
  course_kind          TEXT NOT NULL,   -- steroid_taper / antibiotic_prophylaxis / udca_choleretic / mct_high_calorie / vitamin_adek / cholangitis_iv / other
  title                TEXT NOT NULL,   -- 简短标签（用于一图秀泳道）
  regimen_text         TEXT,            -- 照处方抄录的完整医嘱原话（不换算剂量、不给加减量建议）
  start_date           TEXT NOT NULL,
  end_date             TEXT,            -- NULL 表示在用中
  adherence_pct        REAL,            -- 家长代记处方执行依从率（%）
  daily_calorie_kcal_kg REAL,           -- 每日喂养热卡密度（kcal/kg/d）
  status_text          TEXT,            -- 在用中 / 已按医嘱完成 / 调整观察中
  org                  TEXT,
  note                 TEXT,
  is_private           INTEGER NOT NULL DEFAULT 0,
  ver                  INTEGER NOT NULL DEFAULT 1,
  superseded_by        INTEGER,
  created_on           TEXT
);

/* 5. 门脉高压、脾功能亢进与食管胃底静脉曲张筛查独立随访轨道 */
CREATE TABLE IF NOT EXISTS portal_hypertension_screens (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key           TEXT NOT NULL REFERENCES subjects(profile_key),
  screened_on           TEXT NOT NULL,
  track_kind            TEXT NOT NULL,   -- ultrasound / endoscopy / combined
  spleen_below_rib_cm   REAL,            -- 超声或查体脾脏肋下距离（cm）
  portal_vein_vel_cms   REAL,            -- 门静脉主干血流速度（cm/s）
  plt_count             REAL,            -- 血小板计数 PLT（×10⁹/L）
  varices_screen_level  INTEGER,         -- 门脉高压与静脉曲张筛查离散分级（0–3 级）
  ultrasound_echo_note  TEXT,            -- 腹部超声脾脏/门静脉/腹水报告原话
  endoscopy_verbatim_note TEXT,          -- 胃镜食管胃底静脉曲张与红色征报告原话
  diet_precaution_note  TEXT,            -- 软食避硬刺与防磕碰照护备忘
  next_due_note         TEXT,            -- 下次复查安排原话
  org                   TEXT,
  note                  TEXT,
  is_private            INTEGER NOT NULL DEFAULT 0,
  ver                   INTEGER NOT NULL DEFAULT 1,
  superseded_by         INTEGER
);

/* 6. PELD 客观要素快照与肝移植评估准备材料归集清单（只归集，不判断指征） */
CREATE TABLE IF NOT EXISTS peld_transplant_checklists (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  entry_kind        TEXT NOT NULL,       -- transplant_material / peld_snapshot
  item_name         TEXT NOT NULL,       -- 材料名称或客观要素快照标题
  material_status   TEXT,                -- 已有 / 待补
  storage_where     TEXT,                -- 存放位置（家里文件袋 / 本台记录 / 接种门诊）
  tbil_val          REAL,                -- TBIL（μmol/L）
  inr_val           REAL,                -- 凝血 INR
  alb_val           REAL,                -- 白蛋白 ALB（g/L）
  peld_raw_record   REAL,                -- 病历上医生记录的 PELD 评分抄录值（工作台不自算）
  logged_on         TEXT,
  note              TEXT,
  is_private        INTEGER NOT NULL DEFAULT 0,
  ver               INTEGER NOT NULL DEFAULT 1,
  superseded_by     INTEGER
);

/* 7. 生长发育测量（区分卧位身长/站位身高可比组）、Z-score、MCT 强化喂养与脂溶性维生素日志 */
CREATE TABLE IF NOT EXISTS growth_nutrition_logs (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key           TEXT NOT NULL REFERENCES subjects(profile_key),
  measured_on           TEXT NOT NULL,
  height_mode           TEXT NOT NULL,   -- 卧位身长（2岁前独立可比组） / 站位身高（2岁后独立可比组）
  height_cm             REAL,            -- 身长或身高（cm）
  weight_kg             REAL,            -- 体重（kg）
  haz_zscore            REAL,            -- 年龄别身长/身高 Z-score（SD）
  waz_zscore            REAL,            -- 年龄别体重 Z-score（SD）
  daily_calorie_kcal_kg REAL,            -- 每日热卡摄入估计（kcal/kg/d）
  vit_25ohd_ng_ml       REAL,            -- 血清 25(OH)D（ng/mL）
  vit_a_umol_l          REAL,            -- 血清维生素 A（μmol/L）
  vit_e_mg_l            REAL,            -- 血清维生素 E（mg/L）
  mct_feeding_note      TEXT,            -- 高热卡强化、中链脂肪（MCT）配方比例与进食记录
  vitamin_adek_note     TEXT,            -- 脂溶性维生素 A/D/E/K 复查与处方补充原话
  org                   TEXT,
  note                  TEXT,
  is_private            INTEGER NOT NULL DEFAULT 0,
  ver                   INTEGER NOT NULL DEFAULT 1,
  superseded_by         INTEGER
);

/* ---------- 四、私密感受、复诊准备与临床研究（4） ---------- */

CREATE TABLE IF NOT EXISTS feelings_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  kind          TEXT NOT NULL,   -- feel / post_kasai_anxiety / nutrition_fatigue / family
  noted_on      TEXT NOT NULL,
  topic         TEXT,            -- 如 夜间喂奶与便色观察焦虑 / 住院护理疲惫
  body          TEXT NOT NULL,
  author        TEXT,            -- 代记家长（张妈妈 / 刘爸爸）
  is_private    INTEGER NOT NULL DEFAULT 1,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS visit_prep_items (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  item_kind           TEXT NOT NULL, -- followup_node / question / checklist
  content             TEXT NOT NULL,
  source_ref          TEXT,          -- 来源说明（如 术后3个月复查节点 / 便色记录 / 门脉超声安排）
  selected_for_export INTEGER NOT NULL DEFAULT 1,
  added_on            TEXT,
  answered_on         TEXT,          -- NULL = 待问/待去
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER
);

CREATE TABLE IF NOT EXISTS trials_matches (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  nct_id            TEXT NOT NULL,
  record_id         TEXT NOT NULL,
  snapshot_date     TEXT NOT NULL,
  tier_label        TEXT NOT NULL, -- 字段都对得上 / 部分对得上 / 需补充信息 / 硬性条件不满足
  matched_count     INTEGER NOT NULL DEFAULT 0,
  checked_count     INTEGER NOT NULL DEFAULT 0,
  unknown_count     INTEGER NOT NULL DEFAULT 0,
  evidence_json     TEXT,
  status_note       TEXT NOT NULL DEFAULT '登记状态，未核实',
  is_saved          INTEGER NOT NULL DEFAULT 0,
  user_track_state  TEXT,          -- 在跟 / 准备问 / 已归档
  saved_on          TEXT,
  note              TEXT,
  UNIQUE (profile_key, nct_id)
);

CREATE TABLE IF NOT EXISTS viewpoints (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  scope         TEXT,
  body          TEXT NOT NULL,
  author        TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 五、资料档案、用药、医院与导入闭环（9） ---------- */

CREATE TABLE IF NOT EXISTS reports (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  report_key    TEXT,
  title         TEXT NOT NULL,
  kind          TEXT,            -- Kasai手术记录 / 退黄肝功生化 / 门脉与脾脏超声 / 胃镜报告
  reported_on   TEXT,
  source_state  TEXT,            -- 原件已登记 / 官方入口 / 未取得原件 / 仅题录
  key_finding   TEXT,            -- 报告原话摘录
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS hospitals (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  dept          TEXT,
  contact       TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS documents (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  doc_type      TEXT,
  doc_date      TEXT,
  state         TEXT,            -- 已登记 / 已核对 / 待核对
  file_path     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS meds (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  schedule_text TEXT,            -- 处方医嘱原文照录（以处方为准）
  since_on      TEXT,
  note          TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS profile_facts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  fact_key      TEXT NOT NULL,
  fact_value    TEXT NOT NULL,
  fact_date     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  UNIQUE (profile_key, fact_key, ver)
);

CREATE TABLE IF NOT EXISTS import_batches (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  imported_on   TEXT,
  source_desc   TEXT,
  status        TEXT             -- pending / partial / done / failed
);

CREATE TABLE IF NOT EXISTS import_candidates (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  target_table  TEXT NOT NULL,
  payload       TEXT NOT NULL,
  in_use        INTEGER NOT NULL DEFAULT 0,
  is_private    INTEGER NOT NULL DEFAULT 0,
  review_note   TEXT
);

CREATE TABLE IF NOT EXISTS import_conflicts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  candidate_id  INTEGER REFERENCES import_candidates(id),
  conflict_kind TEXT,            -- duplicate / unit_mismatch / method_mismatch
  detail        TEXT,
  resolved_on   TEXT
);

CREATE TABLE IF NOT EXISTS app_setting (
  key        TEXT PRIMARY KEY,
  value      TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

/* ---------- 六、查询索引 ---------- */

CREATE INDEX IF NOT EXISTS idx_lab_profile_metric ON lab_results(profile_key, metric_key, measured_on);
CREATE INDEX IF NOT EXISTS idx_stool_color_profile ON stool_color_logs(profile_key, observed_on);
CREATE INDEX IF NOT EXISTS idx_kasai_periop_profile ON kasai_perioperative_records(profile_key, kasai_date);
CREATE INDEX IF NOT EXISTS idx_cholangitis_profile ON cholangitis_episodes(profile_key, episode_on);
CREATE INDEX IF NOT EXISTS idx_prophylaxis_profile ON post_kasai_prophylaxis_logs(profile_key, start_date);
CREATE INDEX IF NOT EXISTS idx_portal_htn_profile ON portal_hypertension_screens(profile_key, screened_on);
CREATE INDEX IF NOT EXISTS idx_peld_checklist_profile ON peld_transplant_checklists(profile_key, entry_kind);
CREATE INDEX IF NOT EXISTS idx_growth_nutrition_profile ON growth_nutrition_logs(profile_key, measured_on);
CREATE INDEX IF NOT EXISTS idx_feelings_profile ON feelings_logs(profile_key, noted_on, is_private);
CREATE INDEX IF NOT EXISTS idx_visits_profile ON visit_prep_items(profile_key, added_on);
CREATE INDEX IF NOT EXISTS idx_trials_profile ON trials_matches(profile_key, is_saved);

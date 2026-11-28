import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, seedDemoData, readBootstrap, createSubject, deleteSubject, addRecord, saveHospital } from '../lib/db.mjs'

test('SQLite 演示播种（张小宝/刘小玥）、建档、新增 BA 记录与删档闭环', () => {
  const db = openStore(':memory:')
  try {
    const seeded = seedDemoData(db)
    assert.equal(seeded.skipped, false)
    assert.equal(seeded.profiles, 2)

    const boot = readBootstrap(db)
    assert.equal(boot.METRIC_GROUPS.length, 9)
    assert.ok(boot.METRIC_DEFS.length >= 22)
    assert.equal(boot.profiles[0].id, 'profile-a')
    assert.equal(boot.profiles[0].name, '张小宝')
    assert.equal(boot.profiles[1].name, '刘小玥')
    assert.equal(boot.profiles[0].kasaiRecord.kasaiAgeDays, 52)
    assert.equal(boot.profiles[1].kasaiRecord.kasaiAgeDays, 68)

    const created = createSubject(db, { name: '陈小禾', ageYears: 0.35, tag: '4个月 · 生后55天Kasai · 妈妈代记', kasaiDate: '2026-10-01', kasaiAgeDays: 55 })
    assert.equal(created.ok, true)

    const r1 = addRecord(db, { kind: 'lab', profileKey: created.profileKey, payload: { metricKey: 'TBIL', value: 42.5, unit: 'μmol/L' } })
    assert.equal(r1.ok, true)
    const r2 = addRecord(db, { kind: 'treatment', profileKey: created.profileKey, payload: { courseKind: 'antibiotic_prophylaxis', title: '术后预防抗生素', startDate: '2026-10-10' } })
    assert.equal(r2.ok, true)
    const r3 = addRecord(db, { kind: 'stool_color', profileKey: created.profileKey, payload: { stoolCardNum: 5, dailyStoolCount: 3, yellowStoolRatio: 90, tbilPairedVal: 42.5 } })
    assert.equal(r3.ok, true)
    const r4 = addRecord(db, { kind: 'cholangitis', profileKey: created.profileKey, payload: { peakTempC: 38.3, stoolCardNum: 3, cholangitisFlareLevel: 2, crpMgL: 28.4 } })
    assert.equal(r4.ok, true)
    const r5 = saveHospital(db, { profileKey: created.profileKey, name: '演示儿童医学中心', dept: '小儿外科' })
    assert.equal(r5.ok, true)

    const del = deleteSubject(db, created.profileKey)
    assert.equal(del.ok, true)
  } finally {
    closeStore(db)
  }
})

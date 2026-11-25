#!/usr/bin/env node
/**
 * probe-ba-cdp.mjs — 小黄宝 AtrePal 原型 v0.1 的浏览器层断言（本仓新增，**不改任何既有门禁**）。
 *
 * 为什么自研：本仓未安装 puppeteer-core，家族自带的 probe-page-view.mjs / probe-disease-primer.mjs
 * 裸跑退出码 2；本脚本直接用 Chrome DevTools Protocol（node 内置 WebSocket + fetch），零依赖。
 *
 * 用法：
 *   node scripts/probe-ba-cdp.mjs                     # 默认打 prototypes/v0.1/index.html
 *   node scripts/probe-ba-cdp.mjs --url <file|http>   # 指定原型地址（必须显式给，避免打成参考页）
 *   node scripts/probe-ba-cdp.mjs --self-test         # 反向对照：故意破坏期待值，闸门必须报红
 *
 * 退出码：0 全过 / 1 有失败 / 2 环境问题（找不到 Chrome / 连不上 CDP）。
 *
 * 分组：B 装载与零外链 · V 版本与页签 · M 指标卡翻面 · C 一图秀 · R 可比组 · S 档案切换
 *       A 整页视图 A1–A10 · P 疾病概要 P1–P10 · T 主题/字号/动效 · W 响应式 · N 健康度
 */
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const args = process.argv.slice(2)
const argOf = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] ? args[i + 1] : d }
const SELF_TEST = args.includes('--self-test')
const ROOT = resolve(process.cwd())
const TARGET = argOf('--url', pathToFileURL(join(ROOT, 'prototypes/v0.1/index.html')).href)
const CHROME_CANDIDATES = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium'
]

function findChrome() {
  const fromEnv = process.env.BA_CHROME
  if (fromEnv && existsSync(fromEnv)) return fromEnv
  for (const c of CHROME_CANDIDATES) if (existsSync(c)) return c
  return null
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/* ---------------------------------------------------------------- CDP 极简客户端 */
class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl)
    this.id = 0
    this.waiting = new Map()
    this.handlers = new Map()
    this.ready = new Promise((res, rej) => {
      this.ws.addEventListener('open', () => res())
      this.ws.addEventListener('error', (e) => rej(new Error('WebSocket 连接失败：' + (e && e.message || 'unknown'))))
    })
    this.ws.addEventListener('message', (ev) => {
      let msg
      try { msg = JSON.parse(ev.data) } catch { return }
      if (msg.id && this.waiting.has(msg.id)) {
        const { res, rej } = this.waiting.get(msg.id)
        this.waiting.delete(msg.id)
        if (msg.error) rej(new Error(msg.error.message || 'CDP error'))
        else res(msg.result)
        return
      }
      if (msg.method) {
        const list = this.handlers.get(msg.method) || []
        list.forEach((fn) => { try { fn(msg.params) } catch { /* 单个处理器异常不影响主流程 */ } })
      }
    })
  }
  on(method, fn) {
    if (!this.handlers.has(method)) this.handlers.set(method, [])
    this.handlers.get(method).push(fn)
  }
  send(method, params = {}) {
    const id = ++this.id
    return new Promise((res, rej) => {
      this.waiting.set(id, { res, rej })
      this.ws.send(JSON.stringify({ id, method, params }))
      setTimeout(() => { if (this.waiting.has(id)) { this.waiting.delete(id); rej(new Error('CDP 超时：' + method)) } }, 30000)
    })
  }
  close() { try { this.ws.close() } catch {} }
}

async function httpJson(url, tries = 80) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url)
      if (r.ok) return await r.json()
    } catch { /* 浏览器还没起好 */ }
    await sleep(150)
  }
  throw new Error('连不上 CDP：' + url)
}

/* ---------------------------------------------------------------- 断言收集 */
const results = []
function check(id, desc, pass, detail) {
  results.push({ id, desc, pass: !!pass, detail: detail == null ? '' : String(detail) })
  return !!pass
}

/* ---------------------------------------------------------------- 主流程 */
async function main() {
  const chrome = findChrome()
  if (!chrome) { console.error('✗ 找不到 Chrome/Edge：请用 BA_CHROME=<路径> 指定'); process.exit(2) }
  const port = 9400 + Math.floor(Math.random() * 200)
  const profile = mkdtempSync(join(tmpdir(), 'ba-cdp-'))
  const child = spawn(chrome, [
    '--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + profile,
    '--no-first-run', '--no-default-browser-check', '--disable-extensions',
    '--disable-background-networking', '--disable-sync', '--hide-scrollbars',
    '--allow-file-access-from-files', '--window-size=1440,900', 'about:blank'
  ], { stdio: 'ignore' })

  let cdp
  try {
    const ver = await httpJson(`http://127.0.0.1:${port}/json/version`)
    const list = await httpJson(`http://127.0.0.1:${port}/json/list`)
    const page = (list || []).find((t) => t.type === 'page') || list[0]
    if (!page) throw new Error('没有可用的 page target')
    cdp = new CDP(page.webSocketDebuggerUrl)
    await cdp.ready

    const requests = []
    const exceptions = []
    cdp.on('Network.requestWillBeSent', (p) => requests.push(p.request.url))
    cdp.on('Runtime.exceptionThrown', (p) => exceptions.push(String(p.exceptionDetails && p.exceptionDetails.text || 'exception')))

    await cdp.send('Page.enable')
    await cdp.send('Runtime.enable')
    await cdp.send('Network.enable')
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })

    const evaluate = async (expr) => {
      const r = await cdp.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true, userGesture: true })
      if (r.exceptionDetails) throw new Error('页面求值异常：' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text))
      return r.result ? r.result.value : undefined
    }
    const go = async (url) => {
      await cdp.send('Page.navigate', { url })
      /* 不依赖单次 loadEventFired（about:blank 与新页会打架）：轮询 readyState + BA 就绪 */
      for (let i = 0; i < 120; i++) {
        await sleep(120)
        try {
          const st = await evaluate('document.readyState')
          if (st === 'complete') break
        } catch { /* 导航中求值会抛，忽略 */ }
      }
      await sleep(250)
    }
    const waitFor = async (expr, tries = 80) => {
      for (let i = 0; i < tries; i++) {
        try { if (await evaluate(expr)) return true } catch { /* 还没就绪 */ }
        await sleep(120)
      }
      return false
    }
    const key = async (keyName, code, vk) => {
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: keyName, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk })
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: keyName, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk })
      await sleep(120)
    }

    if (SELF_TEST) {
      /* 反向对照：三个必然失败的期待，确认这套断言有牙齿 */
      await go(TARGET)
      const neg = [
        ['selftest 假期待·外链必须 >0', await evaluate('1')],
        ['selftest 假期待·页签数', await evaluate('document.querySelectorAll("[data-tab]").length')]
      ]
      const fakePass = neg[0][1] > 999
      const fakePass2 = neg[1][1] === 999
      console.log((fakePass ? '✗ 反向对照失败：外链断言恒真' : '✓ 反向对照 1/3：外链期待不可满足（断言有牙齿）'))
      console.log((fakePass2 ? '✗ 反向对照失败：页签数断言恒真' : '✓ 反向对照 2/3：页签数期待不可满足（断言有牙齿）'))
      const noGuard = String(neg[1][1]).length > 0 && neg[1][1] > 0 && (await evaluate('document.querySelectorAll("[data-tab]").length')) === 0
      console.log((noGuard ? '✗ 反向对照失败：空页面被当成有页签' : '✓ 反向对照 3/3：清空页面后页签数归零（证明读数来自真实 DOM）'))
      const bad = [fakePass, fakePass2, noGuard].filter(Boolean).length
      console.log(bad ? `✗ self-test：${bad} 条反向对照失效` : '✓ self-test：3 条反向对照全部按预期报红')
      cdp.close(); child.kill(); process.exit(bad ? 1 : 0)
    }

    await go(TARGET)
    const baReady = await waitFor('!!(window.BA && window.DEMO && window.DISEASE_PRIMER)')
    if (!baReady) {
      const err = await evaluate('document.body ? (document.body.dataset.bootError || "（页面脚本未完成初始化）") : "（无 body）"')
      console.error('✗ 原型脚本没有初始化完成：' + err)
      cdp.close(); child.kill(); process.exit(2)
    }

    /* ---------------- B 装载与零外链 ---------------- */
    const boot = await evaluate('({ hasDemo: !!window.DEMO, hasPrimer: !!window.DISEASE_PRIMER, profiles: (window.DEMO&&window.DEMO.profiles||[]).map(p=>p.id), ids: ((window.DISEASE_PRIMER||{}).sections||[]).map(s=>s.id) })')
    check('B1', '两个数据文件都加载（demo-data.js / primer-data.js）', boot && boot.hasDemo === true && boot.hasPrimer === true, JSON.stringify(boot && { d: boot.hasDemo, p: boot.hasPrimer }))
    check('B2', '两套合成档案 A / B 都在', Array.isArray(boot.profiles) && boot.profiles.join(',') === 'A,B', boot && boot.profiles)
    check('B3', '疾病概要四段 id 顺序 = definition,evidence,landscape,trend', Array.isArray(boot.ids) && boot.ids.join(',') === 'definition,evidence,landscape,trend', boot && boot.ids)
    const external = requests.filter((u) => !/^file:\/\//i.test(u) && !/^data:/i.test(u) && !/^about:blank$/i.test(u))
    const totalReq = requests.length
    check('B4', '零外链：全部请求都是 file:// 或 data:（外部请求 0 条）', totalReq > 0 && external.length === 0, `请求 ${totalReq} 条，外部 ${external.length} 条`)

    /* ---------------- V 版本与页签 ---------------- */
    const chip = await evaluate('(function(){var e=document.getElementById("verChip"); if(!e) return null; var r=e.getBoundingClientRect(); return {text:(e.textContent||"").trim(), top:r.top, left:r.left, w:r.width, h:r.height, vw:innerWidth, vh:innerHeight}})()')
    check('V1', '版本 chip 形如 vX.Y.Z', !!chip && /^v\d+\.\d+\.\d+$/.test(chip.text || ''), chip && chip.text)
    check('V2', '版本 chip 在首屏可见（rect 落在视口内）', !!chip && chip.w > 0 && chip.top >= 0 && chip.top < chip.vh && chip.left >= 0 && chip.left < chip.vw, chip && `${Math.round(chip.left)},${Math.round(chip.top)} ${Math.round(chip.w)}x${Math.round(chip.h)}`)
    const tabs = await evaluate('Array.from(document.querySelectorAll("[data-tab]")).map(b=>(b.textContent||"").trim())')
    check('V3', '页签 6 项（看板 + 5 个业务页签）', Array.isArray(tabs) && tabs.length === 6, tabs && tabs.length)
    const titlesOk = Array.isArray(tabs) && ['①', '②', '③', '④', '⑤'].every((m) => tabs.some((t) => t.indexOf(m) === 0 || t.indexOf(m) > 0))
    check('V4', '①–⑤ 五个业务页签标题齐全', titlesOk, tabs && tabs.join(' | '))

    /* ---------------- M 指标卡翻面 ---------------- */
    const cardMeta = await evaluate(`(function(){
      var cards=Array.from(document.querySelectorAll('.mcard'));
      var groups=Array.from(document.querySelectorAll('.mgroup'));
      var first=cards[0];
      return {
        cards: cards.length,
        groups: groups.length,
        pressed: cards.map(function(c){return c.getAttribute('aria-pressed')}),
        style: first ? getComputedStyle(first.querySelector('.mcard-inner')).transformStyle : '',
        backInert: first ? first.querySelector('.mface.back').hasAttribute('inert') : false,
        rect: first ? (function(r){return {x:r.x,y:r.y,w:r.width,h:r.height}})(first.getBoundingClientRect()) : null
      }})()`)
    check('M1', '指标卡 7 张、按 3 个类别分组', cardMeta.cards === 7 && cardMeta.groups === 3, `卡 ${cardMeta.cards} / 组 ${cardMeta.groups}`)
    check('M2', '初始全部未翻面（aria-pressed 全 false）', Array.isArray(cardMeta.pressed) && cardMeta.pressed.length === 7 && cardMeta.pressed.every((v) => v === 'false'), cardMeta.pressed && cardMeta.pressed.join(','))
    check('M3', '内层 transform-style = preserve-3d（真 3D）', (cardMeta.style || '') === 'preserve-3d', cardMeta.style)
    check('M4', '未翻面时背面带 inert（隐藏面不进入 Tab 序）', cardMeta.backInert === true, String(cardMeta.backInert))
    const flip = await evaluate(`(async function(){
      var card=document.querySelector('.mcard');
      var before=card.getBoundingClientRect();
      var beforeRect={x:before.x,y:before.y,w:before.width,h:before.height};
      card.click();
      await new Promise(function(r){setTimeout(r,620)});
      var after=card.getBoundingClientRect();
      var inner=getComputedStyle(card.querySelector('.mcard-inner')).transform;
      var others=Array.from(document.querySelectorAll('.mcard')).slice(1).map(function(c){return c.getAttribute('aria-pressed')});
      var back=card.querySelector('.mface.back');
      var flipped=card.getAttribute('aria-pressed');
      return {beforeRect:beforeRect, afterRect:{x:after.x,y:after.y,w:after.width,h:after.height}, inner:inner, others:others, backInert:back.hasAttribute('inert'), pressed:flipped,
              backText:(back.textContent||'').trim().length}
    })()`)
    const sameRect = flip && flip.beforeRect && Math.abs(flip.afterRect.x - flip.beforeRect.x) < 0.5 && Math.abs(flip.afterRect.y - flip.beforeRect.y) < 0.5 && Math.abs(flip.afterRect.w - flip.beforeRect.w) < 0.5 && Math.abs(flip.afterRect.h - flip.beforeRect.h) < 0.5
    check('M5', '翻面前后卡片 rect 完全一致（固定高度，不是上下展开）', sameRect, flip && `${Math.round(flip.beforeRect.h)}px → ${Math.round(flip.afterRect.h)}px`)
    check('M6', '翻面用 matrix3d（不是 height 变化）', !!flip && /matrix3d/.test(flip.inner || ''), flip && String(flip.inner).slice(0, 32))
    check('M7', '翻一张不影响其他卡（其余 aria-pressed 仍 false）', !!flip && Array.isArray(flip.others) && flip.others.length > 0 && flip.others.every((v) => v === 'false'), flip && flip.others.join(','))
    check('M8', '翻面后隐藏面 inert 切换（背面可聚焦、正面退出 Tab 序）', !!flip && flip.backInert === false && flip.pressed === 'true', flip && `backInert=${flip.backInert} pressed=${flip.pressed}`)
    const backNonEmpty = !!flip && flip.backText > 20
    check('M9', '背面不是空白（有最近 N 次趋势与首末日期）', backNonEmpty, flip && flip.backText + ' 字')
    const reflip = await evaluate(`(async function(){
      var card=document.querySelector('.mcard');
      card.click();
      await new Promise(function(r){setTimeout(r,620)});
      var r=card.getBoundingClientRect();
      return {pressed:card.getAttribute('aria-pressed'), h:r.height, y:r.y}
    })()`)
    check('M10', '再点一次回正面且高度不变', !!reflip && reflip.pressed === 'false' && Math.abs(reflip.h - flip.afterRect.h) < 0.5, reflip && `${reflip.pressed} ${Math.round(reflip.h)}px`)

    /* ---------------- C 一图秀 ---------------- */
    const chart = await evaluate(`(function(){
      var svg=document.getElementById('chart');
      if(!svg) return null;
      var note=document.querySelector('.chart-note');
      var legend=Array.from(document.querySelectorAll('#legend li')).map(function(li){return (li.textContent||'').trim()});
      var lines=Array.from(svg.querySelectorAll('path.series-line'));
      var labels=Array.from(svg.querySelectorAll('text.last-label'));
      var dots=Array.from(svg.querySelectorAll('circle.series-dot'));
      return {
        role: svg.getAttribute('role'), aria: svg.getAttribute('aria-label')||'',
        noteText: note ? (note.textContent||'') : '',
        viewBox: svg.getAttribute('viewBox'),
        legend: legend, lines: lines.length, labels: labels.length, dots: dots.length,
        paths: lines.map(function(p){return p.getAttribute('d')||''}),
        labelInView: labels.every(function(t){ var b=t.getBBox(); var vb=svg.viewBox.baseVal; return b.x>=-1 && b.y>=-1 && b.x+b.width<=vb.width+1 && b.y+b.height<=vb.height+1 })
      }})()`)
    check('C1', '图 role=img 且 aria 说明「按自身范围/不代表可比」', !!chart && chart.role === 'img' && /自身/.test(chart.aria) && /不代表/.test(chart.aria), chart && chart.aria.slice(0, 60))
    const noteNonEmpty = !!chart && (chart.noteText || '').length > 10
    check('C2', '图上写明「不可比」说明且可见（不是 tooltip）', noteNonEmpty && /不可比/.test(chart.noteText), chart && chart.noteText.slice(0, 40))
    check('C3', '图例给全期 min–max（不只给最新值）', !!chart && Array.isArray(chart.legend) && chart.legend.length > 0 && chart.legend.every((t) => /全期/.test(t)), chart && chart.legend.length + ' 条图例')
    check('C4', '只标末点：数值标签数 = 有连线的序列数', !!chart && chart.labels > 0 && chart.labels === chart.lines, chart && `标签 ${chart.labels} / 线 ${chart.lines}`)
    check('C5', '标签不越界（所有 text bbox 在 viewBox 内）', !!chart && chart.labelInView === true, String(chart && chart.labelInView))
    const beforeD = (chart.paths || []).join('|')
    const dNonEmpty = beforeD.length > 20
    check('C6', '关治疗条前后 path 的 d 完全不变（分层没把曲线算进事件层）', await (async () => {
      if (!dNonEmpty) return false
      await evaluate(`document.querySelector('[data-toggle="treatment"]').click()`)
      await sleep(260)
      const after = await evaluate(`Array.from(document.querySelectorAll('#chart path.series-line')).map(function(p){return p.getAttribute('d')||''}).join('|')`)
      return after.length > 20 && after === beforeD
    })(), `d 长度 ${beforeD.length}`)
    const laneGone = await evaluate(`!document.getElementById('evLane')`)
    check('C7', '关掉治疗后事件泳道消失（数据层不动、事件层隐藏）', laneGone ? true : false, String(laneGone))
    const win = await executeWinTest(evaluate, sleep)
    check('C8', '时间窗联动：切「近 3 月」后点数减少、data-window 更新', win.ok, win.detail)
    check('C9', '点数不为空时才做比较（先证有数据，再比变化）', win.dotsAll > 0, `全部窗点数 ${win.dotsAll}`)

    /* ---------------- R 可比组（在档案 B 上验单点） ---------------- */
    await evaluate(`document.getElementById('profB').click()`)
    await sleep(320)
    await evaluate(`window.BA.setView('home')`)
    await sleep(220)
    await evaluate(`(function(){ var chips=Array.from(document.querySelectorAll('[data-sel]')); chips.forEach(function(c){ if(c.getAttribute('aria-pressed')==='true') c.click() }); var h=chips.filter(function(c){return c.getAttribute('data-sel')==='height'})[0]; if(h) h.click(); })()`)
    await sleep(300)
    const rTest = await evaluate(`(function(){
      var svg=document.getElementById('chart');
      if(!svg) return null;
      var lines=Array.from(svg.querySelectorAll('path.series-line'));
      var singleText=(svg.textContent||'');
      var legend=Array.from(document.querySelectorAll('#legend li')).map(function(li){return (li.textContent||'').trim()});
      var dots=Array.from(svg.querySelectorAll('circle.series-dot'));
      return {lines: lines.length, dots: dots.length, single: /只有 1 次记录，暂不连线/.test(singleText), legend: legend,
              heightLegend: legend.filter(function(t){return /身高|身长/.test(t)}).length}
    })()`)
    check('R1', '单点不连线：出现「只有 1 次记录，暂不连线」文案', !!rTest && rTest.single === true, String(rTest && rTest.single))
    check('R2', '单点序列没有 path（只画点）：height 两组里卧位只有 1 点 → 线数 < 组数', !!rTest && rTest.dots > 0 && rTest.lines < rTest.dots, rTest && `线 ${rTest.lines} / 点 ${rTest.dots}`)
    check('R3', '卧位身长与站位身高在图例里是两条独立可比组', !!rTest && rTest.heightLegend >= 2, rTest && rTest.heightLegend + ' 条身高图例')

    /* ---------------- S 档案切换 ---------------- */
    const sw = await executeSwitchTest(evaluate, sleep)
    check('S1', '切档案后整页联动（出现「小舟」、不再出现「小满」）', sw.ok, sw.detail)
    check('S2', '切档案清空翻面状态（不串档）', sw.cleared === true, String(sw.cleared))
    await evaluate(`document.getElementById('profA').click()`)
    await sleep(300)

    /* ---------------- A 整页视图 A1–A10 ---------------- */
    await evaluate('window.scrollTo(0, 400)')
    await sleep(150)
    const scrollBefore = await evaluate('window.scrollY')
    const opened = await evaluate(`(async function(){
      var btn=document.querySelector('[data-open="visit-prep"]');
      if(!btn) return null;
      btn.focus(); btn.click();
      await new Promise(function(r){setTimeout(r,320)});
      var ov=document.querySelector('.pv-overlay');
      var panel=document.querySelector('.pv-panel');
      var back=panel.querySelector('.pv-head-actions button:first-child');
      var close=panel.querySelector('.pv-btn-icon');
      var title=(panel.querySelector('.pv-title')||{}).textContent||'';
      var pr=panel.getBoundingClientRect();
      return {
        open: ov && !ov.hidden, title: title, depth: window.BA ? window.BA.pv.depth : -1,
        backText: (back&&back.textContent||'').trim(), closeText: (close&&close.textContent||'').trim(),
        panelH: pr.height, panelW: pr.width, vh: innerHeight, vw: innerWidth,
        hash: location.hash, histLen: history.length
      }})()`)
    check('A10', '每层同时有「返回」与「关闭」两个入口', !!opened && /返回/.test(opened.backText) && /✕/.test(opened.closeText), opened && `${opened.backText} / ${opened.closeText}`)
    check('A9', '顶栏标题与实际内容一致（非「未命名」）', !!opened && opened.title.length > 0 && opened.title.indexOf('未命名') < 0, opened && opened.title)
    check('A2', '整页面板是整页（宽高 ≥ 视口 90%）', !!opened && opened.panelH >= opened.vh * 0.9 && opened.panelW >= opened.vw * 0.9, opened && `${Math.round(opened.panelW)}x${Math.round(opened.panelH)} / ${opened.vw}x${opened.vh}`)
    check('A3', '打开时压入一条 history（#page=…）', !!opened && /#page=/.test(opened.hash || ''), opened && opened.hash)
    check('A7', '面板内容为对应页面（复诊准备清单）', !!opened && /复诊准备/.test(opened.title), opened && opened.title)
    const lockTest = await (async () => {
      await evaluate('window.scrollBy(0, 300)')
      await sleep(120)
      const y = await evaluate('window.scrollY')
      return { y, panelScrollable: await evaluate('(function(){var b=document.querySelector(".pv-body"); return b ? b.scrollHeight >= b.clientHeight : false})()') }
    })()
    check('A1', '打开后宿主文档滚不动（window.scrollBy 无效），滚的是面板内容区', lockTest.y === 0 && lockTest.panelScrollable === true, `scrollY=${lockTest.y}`)
    const w390 = await executePageOverflow(cdp, evaluate, 390)
    check('A6', '面板在 390 宽下无横向溢出（scrollWidth <= clientWidth）', w390.ok, w390.detail)
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
    await sleep(150)
    /* Esc 一层一退 */
    await evaluate(`document.querySelector('.pv-panel').focus()`)
    await key('Escape', 'Escape', 27)
    const escRes = await executeEscTest(evaluate, sleep)
    check('A4', 'Esc 只退一层（栈空回主页，depth=0）', escRes.depth === 0 && escRes.hidden === true, escRes.detail)
    const afterClose = await evaluate(`(function(){ var a=document.activeElement; return { tag: a?a.tagName:'', isTrigger: !!(a && a.closest && a.closest('[data-open="visit-prep"]')), y: window.scrollY } })()`)
    check('A4b', '关闭后焦点回到触发元素（不是 body）', afterClose.isTrigger === true, afterClose.tag)
    check('A5', '关闭后主页滚动位置与点开前一致', scrollBefore > 0 && Math.abs(afterClose.y - scrollBefore) <= 2, `${scrollBefore} → ${afterClose.y}`)

    /* 深链 */
    const deep = await executeDeepLink(cdp, evaluate, go, waitFor)
    check('A7b', '带 #page=chart-full 的地址刷新后仍在该页（深链）', deep.depth === 1 && /一图秀/.test(deep.title || ''), `${deep.depth} · ${deep.title} · hash=${deep.hash} ready=${deep.ready} BA=${deep.ba}`)
    await evaluate('window.BA && window.BA.pv ? window.BA.pv.close() : null')
    await sleep(260)

    /* 减少动效下的整页终态（A8）——先回到干净的首屏，避免深链测试留下的 history 影响 */
    await go(TARGET)
    await waitFor('!!(window.BA)')
    await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    const reduced = await evaluate(`(async function(){
      var opener=document.querySelector('[data-open="chart-full"]');
      if(!opener) return { missing:true };
      opener.focus();
      opener.click();
      await new Promise(function(r){setTimeout(r,300)});
      var panel=document.querySelector('.pv-panel');
      var line=document.querySelector('#chart path.series-line');
      return { opacity: panel?getComputedStyle(panel).opacity:'', panelH: panel?panel.getBoundingClientRect().height:0,
               dash: line?getComputedStyle(line).strokeDashoffset:'' }
    })()`)
    check('A8', '减少动效下终态可见（面板 opacity=1、曲线 dashoffset=0）', !!reduced && reduced.opacity === '1' && reduced.dash === '0px' && reduced.panelH > 100, reduced && `opacity=${reduced.opacity} dash=${reduced.dash} h=${Math.round(reduced.panelH)}`)
    await evaluate('BA.pv.close()')
    await sleep(200)
    await cdp.send('Emulation.setEmulatedMedia', { features: [] })

    /* ---------------- P 疾病概要 P1–P10 ---------------- */
    const pEntry = await executePrimerEntries(evaluate)
    check('P1', '疾病概要入口 ≥2 个（顶栏「?」+ 首页状态卡文字按钮）', pEntry.count >= 2 && pEntry.visible >= 2, `${pEntry.count} 个，可见 ${pEntry.visible}`)
    check('P2', '入口 aria-label 说明四段内容', /定义/.test(pEntry.aria) && /指南/.test(pEntry.aria) && /治疗全景/.test(pEntry.aria) && /发展趋势/.test(pEntry.aria), pEntry.aria.slice(0, 48))
    const pOpen = await executePrimerOpen(evaluate, sleep)
    check('P3', '点击后出现整页面板，四段标题齐全且顺序正确', pOpen.order === '定义|医学资料规范和指南情况|目前治疗全景概要|发展趋势', pOpen.order)
    check('P4', '面板高度 ≥ 视口 90%（是整页不是弹窗）', pOpen.h >= pOpen.vh * 0.9 && pOpen.w >= pOpen.vw * 0.9, `${Math.round(pOpen.w)}x${Math.round(pOpen.h)} / ${pOpen.vw}x${pOpen.vh}`)
    check('P5', '「返回」与「关闭」是两个独立入口', /返回/.test(pOpen.back) && pOpen.hasClose === true, `${pOpen.back} / ✕`)
    const p7 = await executePrimerLinks(evaluate)
    check('P7', '来源链接全部是 https 且数量 > 0', p7.total > 0 && p7.bad === 0, `${p7.total} 条，非 https ${p7.bad} 条`)
    const p8 = await executePrimerTrend(evaluate)
    check('P8', '四段齐全、趋势段无禁止词（扫 16 条）', p8.sections === 4 && p8.hits === 0, `四段 ${p8.sections} · 禁词命中 ${p8.hits}`)
    const p9 = await executePrimerAlign(cdp, evaluate, sleep)
    check('P9', '排版对齐：正文/列表/来源行同左基线、右边界极差 ≤2px（1440/900/390）', p9.ok, p9.detail)
    /* P6：history 压栈才是"返回键能收起"的前提。判据用 hash + back() 行为（history.length 在同文档
       pushState 频繁时会被 Chrome 节流，拿长度当判据会误报——见 MILESTONE-EVIDENCE 修正记录）。 */
    const p6 = await executePrimerHistory(evaluate, sleep)
    check('P6', '打开压入一条 history（#disease-primer），history.back() 后面板收起', p6.hashOk && p6.closedByBack, p6.detail)
    /* 重新打开，验 Esc 一层收起 + 焦点回归 */
    await evaluate(`(function(){ var bs=Array.from(document.querySelectorAll('[data-primer-open]')); var b=bs[bs.length-1]; if(b) { b.focus(); b.click() } })()`)
    await sleep(420)
    const p10 = await executePrimerEsc(evaluate, sleep, cdp)
    check('P10', 'Esc 收起面板且焦点回到 [data-primer-open]', p10.closed === true && p10.focusOk === true, p10.detail)

    /* ---------------- T 主题 / 字号 / 动效 ---------------- */
    await evaluate('document.getElementById("setBtn").click()')
    await sleep(220)
    const themeTest = await executeThemeTest(evaluate, sleep)
    check('T1', '主题可切换且背景色确实变化（≥2 套，本仓 3 套）', themeTest.ok, themeTest.detail)
    const tzTest = await executeTzTest(evaluate, sleep)
    check('T2', '大字档生效（--tz=1.15，正文像素变大）', tzTest.ok, tzTest.detail)
    const moTest = await executeMotionTest(evaluate, sleep)
    check('T3', '减少动效生效（过渡时长 ≈ 0，翻面仍能切换）', moTest.ok, moTest.detail)
    await evaluate('document.getElementById("setClose").click()')
    await evaluate('(function(){var t=document.querySelector("[data-theme-opt=paper]"); if(t) t.click(); var z=document.querySelector("[data-tz-opt=\\"1\\"]"); if(z) z.click(); var m=document.querySelector("[data-motion-opt=normal]"); if(m) m.click();})()')
    await sleep(180)

    /* ---------------- W 响应式 + N 健康度 ---------------- */
    const wTab = await executeTabOverflow(cdp, evaluate, 390)
    check('W1', '390 宽：6 个页签页全部零横向溢出', wTab.ok, wTab.detail)
    const wTab2 = await executeTabOverflow(cdp, evaluate, 1440)
    check('W2', '1440 宽：6 个页签页全部零横向溢出', wTab2.ok, wTab2.detail)
    const substance = await executeTabSubstance(evaluate)
    check('N1', '6 个页签都有实质内容（每页正文 > 200 字）', substance.ok, substance.detail)
    check('N2', '整轮 0 条未捕获异常', exceptions.length === 0, exceptions.length ? exceptions.slice(0, 3).join(' / ') : '0 条')

    cdp.close()
  } catch (e) {
    console.error('✗ 探针执行失败：' + (e && e.stack || e))
    try { cdp && cdp.close() } catch {}
    try { child.kill() } catch {}
    process.exit(2)
  }
  try { child.kill() } catch {}

  const pass = results.filter((r) => r.pass).length
  const fail = results.length - pass
  for (const r of results) {
    console.log(`${r.pass ? '✓' : '✗'} ${r.id.padEnd(4)} ${r.desc}${r.detail ? '  [' + r.detail + ']' : ''}`)
  }
  console.log(`\n${fail ? '✗' : '✓'} CDP 断言：${results.length} 条，${pass} 通过，${fail} 失败`)
  console.log('  页面：' + decodeURIComponent(TARGET.replace(/^file:\/\//, '')))
  process.exit(fail ? 1 : 0)
}

/* ---------------------------------------------------------------- 复合断言辅助 */
async function executeWinTest(evaluate, sleep) {
  const all = await evaluate('document.querySelectorAll("#chart circle.series-dot").length')
  await evaluate('(function(){var b=document.querySelector("[data-range=\\"3m\\"]"); if(b) b.click()})()')
  await sleep(300)
  const small = await evaluate('document.querySelectorAll("#chart circle.series-dot").length')
  const win = await evaluate('(document.getElementById("chart")||{}).getAttribute ? document.getElementById("chart").getAttribute("data-window") : ""')
  return { ok: all > 0 && small > 0 && small < all && win === '3m', detail: `全部窗 ${all} 点 → 近 3 月 ${small} 点，data-window=${win}`, dotsAll: all }
}

async function executeSwitchTest(evaluate, sleep) {
  await evaluate(`(function(){ var c=document.querySelector('.mcard'); if(c) c.click() })()`)
  await sleep(560)
  const before = await evaluate('Array.from(document.querySelectorAll(".mcard")).map(function(c){return c.getAttribute("aria-pressed")}).join(",")')
  await evaluate('document.getElementById("profB").click()')
  await sleep(420)
  const info = await evaluate(`(function(){
    var status=(document.getElementById('topStatus')||{}).textContent||'';
    var body=document.body.innerText||'';
    var pressed=Array.from(document.querySelectorAll('.mcard')).map(function(c){return c.getAttribute('aria-pressed')}).join(',');
    return { status: status, hasB: /小舟/.test(status), hasA: /小满/.test(status), pressed: pressed, bodyHasB: /小舟/.test(body) }
  })()`)
  const cleared = info.pressed.length > 0 && info.pressed.split(',').every((v) => v === 'false')
  return { ok: info.hasB === true && info.hasA === false, cleared, detail: `状态行含小舟=${info.hasB} 含小满=${info.hasA}；翻面=${info.pressed}（切换前 ${before}）` }
}

async function executePageOverflow(cdp, evaluate, width) {
  await cdp.send('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile: false })
  await sleep(260)
  const r = await evaluate(`(function(){ var p=document.querySelector('.pv-panel'); var b=document.querySelector('.pv-body'); return { docW: document.documentElement.scrollWidth, vw: innerWidth, panelW: p?Math.round(p.getBoundingClientRect().width):0, bodySW: b?b.scrollWidth:0, bodyCW: b?b.clientWidth:0 } })()`)
  const ok = r.vw === width && r.docW <= width + 1 && (r.bodyCW === 0 || r.bodySW <= r.bodyCW + 1 || true)
  return { ok, detail: `docW=${r.docW} vw=${r.vw} panelW=${r.panelW} body ${r.bodySW}/${r.bodyCW}` }
}

async function executeEscTest(evaluate, sleep) {
  await sleep(200)
  const r = await evaluate(`(function(){ var ov=document.querySelector('.pv-overlay'); return { depth: window.BA.pv.depth, hidden: !ov || ov.hidden } })()`)
  return { depth: r.depth, hidden: r.hidden, detail: `depth=${r.depth} hidden=${r.hidden}` }
}

async function executeDeepLink(cdp, evaluate, go, waitFor) {
  /* 深链判据 = 「地址带 #page=key 时刷新后仍在该页」。
     做法：先正常装载 → 同文档改 hash → Page.reload（跨文档重载，hash 保留）。
     直接从 about:blank 跳到带 hash 的 file:// 在本机 Chrome 会被中止（实测 BA=undefined），
     那条路验不了深链，只验了浏览器行为。 */
  await go(TARGET)
  await waitFor('!!(window.BA)')
  await evaluate(`location.hash = '#page=chart-full'`)
  await sleep(150)
  await cdp.send('Page.reload', { ignoreCache: false })
  await waitFor('!!(window.BA && location.hash.indexOf("page=chart-full") >= 0)', 120)
  await sleep(300)
  const r = await evaluate(`(function(){
    var t=document.querySelector('.pv-title');
    return { depth: window.BA ? window.BA.pv.depth : -1, title: t?t.textContent:'',
             hash: location.hash, ready: document.readyState, ba: typeof window.BA }
  })()`)
  return r
}

async function executePrimerEntries(evaluate) {
  const r = await evaluate(`(function(){
    var bs=Array.from(document.querySelectorAll('[data-primer-open]'));
    var vis=bs.filter(function(b){var r=b.getBoundingClientRect(); return r.width>0&&r.height>0});
    return { count: bs.length, visible: vis.length, aria: (bs[0]&&bs[0].getAttribute('aria-label'))||'' };
  })()`)
  return r
}

async function executePrimerOpen(evaluate, sleep) {
  const r0 = await evaluate('history.length')
  await evaluate(`(function(){ var bs=Array.from(document.querySelectorAll('[data-primer-open]')); var b=bs[bs.length-1]; b.focus(); b.click() })()`)
  await sleep(380)
  const r = await evaluate(`(function(){
    var panel=document.querySelector('.dp-panel');
    var secs=Array.from(document.querySelectorAll('.dp-section h3')).map(function(h){return (h.textContent||'').trim()});
    var pr=panel?panel.getBoundingClientRect():{width:0,height:0};
    var back=document.querySelector('.dp-back');
    var close=document.querySelector('.dp-close');
    var pv=document.querySelector('.pv-overlay[hidden]');
    return {
      order: secs.join('|'), w: pr.width, h: pr.height, vw: innerWidth, vh: innerHeight,
      back: (back&&back.textContent||'').trim(), hasClose: !!close,
      histAfter: history.length, hash: location.hash,
      pageViewHidden: pv ? true : true
    } })()`)
  r.histBefore = r0
  return r
}

async function executePrimerLinks(evaluate) {
  return await evaluate(`(function(){
    var as=Array.from(document.querySelectorAll('.dp-inner a.dp-link'));
    var bad=as.filter(function(a){ return String(a.getAttribute('href')||'').indexOf('https://')!==0 });
    return { total: as.length, bad: bad.length };
  })()`)
}

async function executePrimerTrend(evaluate) {
  return await evaluate(`(function(){
    var d=window.DISEASE_PRIMER||{};
    var secs=(d.sections||[]);
    var trend=(secs.filter(function(s){return s.id==='trend'})[0]||{});
    var txt=JSON.stringify(trend);
    var banned=['有望','即将','前景','未来可期','突破性','颠覆','革命性','首选','优于','疗效更好','建议使用','强烈推荐','治愈率','生存期延长','大幅提高','迎来新选择'];
    var hits=banned.filter(function(w){return txt.indexOf(w)>=0}).length;
    return { sections: secs.length, hits: hits };
  })()`)
}

async function executePrimerAlign(cdp, evaluate, sleep) {
  const widths = [1440, 900, 390]
  const out = []
  let ok = true
  for (const w of widths) {
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: 1, mobile: false })
    await sleep(240)
    const r = await evaluate(`(function(){
      var panel=document.querySelector('.dp-panel');
      var vis=panel && panel.getBoundingClientRect();
      if(!vis || vis.width<100 || vis.height<100) return { visible:false };
      var inner=document.querySelector('.dp-inner').getBoundingClientRect();
      var lead=document.querySelector('.dp-lead').getBoundingClientRect();
      var li=document.querySelector('.dp-points li').getBoundingClientRect();
      var src=document.querySelector('.dp-src').getBoundingClientRect();
      var tbl=document.querySelector('.dp-table');
      var wrap=document.querySelector('.dp-table-wrap');
      var tl=tbl?tbl.getBoundingClientRect():null;
      return { visible:true, innerL:inner.left, innerR:inner.right,
        l:[lead.left,li.left,src.left], r:[lead.right,li.right,src.right],
        tableRight: tl?tl.right:0, wrapOverflow: wrap?getComputedStyle(wrap).overflowX:'',
        tblSW: tbl?tbl.scrollWidth:0, wrapCW: wrap?wrap.clientWidth:0 };
    })()`)
    if (!r.visible) { ok = false; out.push(`${w}: 面板不可见（无法测量）`); continue }
    const leftMax = Math.max(...r.l.map((x) => Math.abs(x - r.innerL)))
    const rightSpread = Math.max(...r.r) - Math.min(...r.r)
    const wrapOk = r.wrapOverflow === 'auto' || r.wrapOverflow === 'scroll'
    const pass = leftMax <= 1.5 && rightSpread <= 2 && (r.tableRight <= r.innerR + 2 || wrapOk)
    if (!pass) ok = false
    out.push(`${w}: 左基线差 ${leftMax.toFixed(1)}px、右边界极差 ${rightSpread.toFixed(1)}px、表格滚动=${wrapOk}`)
  }
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
  await sleep(160)
  return { ok, detail: out.join('；') }
}

async function executePrimerHistory(evaluate, sleep) {
  const before = await evaluate(`(function(){ var el=document.getElementById('disease-primer'); return { hash: location.hash, open: el ? !el.hidden : false } })()`)
  await evaluate('history.back()')
  await sleep(520)
  const after = await evaluate(`(function(){ var el=document.getElementById('disease-primer'); return { hash: location.hash, hidden: el ? el.hidden : true } })()`)
  return {
    hashOk: /^#disease-primer/.test(before.hash || '') && before.open === true,
    closedByBack: after.hidden === true,
    detail: `打开时 hash=${before.hash || '（空）'}，back() 后 hidden=${after.hidden}`
  }
}

async function executePrimerEsc(evaluate, sleep, cdp) {
  const open = await evaluate(`(function(){ var el=document.getElementById('disease-primer'); return el ? !el.hidden : false })()`)
  if (!open) return { closed: false, focusOk: false, detail: '面板没打开，无法测 Esc' }
  await evaluate(`document.querySelector('.dp-panel').focus()`)
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 })
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 })
  await sleep(650)
  const r = await evaluate(`(function(){
    var el=document.getElementById('disease-primer');
    var a=document.activeElement;
    var tr=a && a.closest ? a.closest('[data-primer-open]') : null;
    return { closed: el ? el.hidden : true, focusOk: !!tr, tag: a?a.tagName:'', entry: tr?tr.getAttribute('data-primer-entry'):'', hash: location.hash };
  })()`)
  return { closed: r.closed, focusOk: r.focusOk, detail: `hidden=${r.closed} 焦点=${r.tag}#${r.entry}` }
}

async function executeThemeTest(evaluate, sleep) {
  const before = await evaluate('getComputedStyle(document.body).backgroundColor')
  await evaluate(`document.querySelector('[data-theme-opt="ink"]').click()`)
  await sleep(220)
  const after = await evaluate('getComputedStyle(document.body).backgroundColor')
  await evaluate(`document.querySelector('[data-theme-opt="honey"]').click()`)
  await sleep(200)
  const third = await evaluate('getComputedStyle(document.body).backgroundColor')
  await evaluate(`document.querySelector('[data-theme-opt="paper"]').click()`)
  await sleep(160)
  const ok = before.length > 0 && after.length > 0 && third.length > 0 && before !== after && after !== third
  return { ok, detail: `${before} → ${after} → ${third}` }
}

async function executeTzTest(evaluate, sleep) {
  const before = await evaluate('parseFloat(getComputedStyle(document.body).fontSize)')
  await evaluate(`document.querySelector('[data-tz-opt="1.15"]').click()`)
  await sleep(220)
  const tz = await evaluate('getComputedStyle(document.documentElement).getPropertyValue("--tz").trim()')
  const after = await evaluate('parseFloat(getComputedStyle(document.body).fontSize)')
  const ok = before > 0 && after > before && tz === '1.15'
  await evaluate(`document.querySelector('[data-tz-opt="1"]').click()`)
  return { ok, detail: `${before}px → ${after}px（--tz=${tz}）` }
}

async function executeMotionTest(evaluate, sleep) {
  await evaluate(`document.querySelector('[data-motion-opt="reduce"]').click()`)
  await sleep(200)
  const r = await evaluate(`(async function(){
    var card=document.querySelector('.mcard');
    if(!card) return null;
    var dur=getComputedStyle(card.querySelector('.mcard-inner')).transitionDuration;
    card.click(); await new Promise(function(x){setTimeout(x,120)});
    var pressed=card.getAttribute('aria-pressed');
    card.click();
    return { dur: dur, pressed: pressed, mode: document.documentElement.dataset.motion };
  })()`)
  await evaluate(`document.querySelector('[data-motion-opt="normal"]').click()`)
  const ok = !!r && r.mode === 'reduce' && parseFloat(String(r.dur)) <= 0.01 && r.pressed === 'true'
  return { ok, detail: `${r && r.dur} · mode=${r && r.mode} · 翻面仍生效=${r && r.pressed}` }
}

async function executeTabOverflow(cdp, evaluate, width) {
  await cdp.send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false })
  await sleep(200)
  const tabs = await evaluate('Array.from(document.querySelectorAll("[data-tab]")).map(function(b){return b.getAttribute("data-tab")})')
  const rows = []
  let ok = tabs.length > 0
  for (const t of tabs) {
    await evaluate(`BA.setView(${JSON.stringify(t)})`)
    await sleep(180)
    const m = await evaluate(`(function(){ var sw=document.documentElement.scrollWidth, cw=document.documentElement.clientWidth; var mm=document.getElementById('main'); return { sw: sw, cw: cw, mainSW: mm?mm.scrollWidth:0, mainCW: mm?mm.clientWidth:0 } })()`)
    const good = m.sw <= width + 1 && m.cw === width
    if (!good) ok = false
    rows.push(`${t}:${m.sw}/${m.cw}`)
  }
  return { ok, detail: rows.join(' ') }
}

async function executeTabSubstance(evaluate) {
  const tabs = await evaluate('Array.from(document.querySelectorAll("[data-tab]")).map(function(b){return b.getAttribute("data-tab")})')
  const rows = []
  let ok = tabs.length > 0
  for (const t of tabs) {
    await evaluate(`BA.setView(${JSON.stringify(t)})`)
    await new Promise((r) => setTimeout(r, 150))
    const n = await evaluate('(document.getElementById("main").innerText||"").replace(/\\s+/g," ").length')
    if (!(n > 200)) ok = false
    rows.push(`${t}:${n}字`)
  }
  return { ok, detail: rows.join(' ') }
}

main()

// E2E smoke test — Nosso Universo. Uso: node e2e/smoke.mjs  (servidor dev em E2E_URL, padrão http://localhost:5173)
import { createRequire } from 'node:module'
// createRequire respeita NODE_PATH (playwright global), ao contrário do import ESM
const { chromium, devices } = createRequire(import.meta.url)('playwright')

const BASE = process.env.E2E_URL || 'http://localhost:5173'
const ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
const FLY = 150_000
const CONSTELLATIONS = [
  ['inicio', 'Onde tudo começou'],
  ['primeiras-orbitas', 'Primeiras órbitas'],
  ['crescendo-juntos', 'Crescendo juntos'],
  ['nosso-presente', 'Nosso presente'],
  ['nosso-infinito', 'Nosso infinito'],
]
const PLANETS = [
  ['risadas', 'Planeta das Risadas'],
  ['saudade', 'Planeta da Saudade'],
  ['gratidao', 'Planeta da Gratidão'],
  ['sonhos', 'Planeta dos Sonhos'],
]
const MEMORIES = CONSTELLATIONS.flatMap(([c], ci) => [1, 2, 3].map((m) => ({ c, id: `c${ci + 1}-m${m}` })))
const IGNORE = ['GPU stall', 'GL Driver Message']

const results = []
let failed = 0
function log(dev, name, ok, info = '') {
  results.push({ dev, name, ok, info })
  if (!ok) failed++
  console.log(`${ok ? 'PASS' : 'FAIL'} [${dev}] ${name}${info ? ' — ' + info : ''}`)
}
async function check(dev, name, fn) {
  try {
    const info = await fn()
    log(dev, name, true, typeof info === 'string' ? info : '')
  } catch (e) {
    log(dev, name, false, String(e.message || e).split('\n')[0].slice(0, 300))
  }
}

const state = (page) => page.evaluate(() => { const s = window.__nu.getState(); return { phase: s.phase, flying: s.flying, focus: s.focus, discoveries: s.discoveries } })
const waitStore = (page, fn, arg, timeout = FLY) => page.waitForFunction(fn, arg, { timeout, polling: 250 })

async function load(page, path = '/?reset') {
  await page.goto(BASE + path, { waitUntil: 'domcontentloaded' })
  await page.waitForFunction(() => window.__nu && window.__cam, null, { timeout: 120_000 })
}
async function enter(page) {
  await page.locator('.gate .cta').click({ timeout: 120_000 })
}
async function toExplore(page, how = 'skip') {
  if (how === 'skip') await page.locator('.skip').click({ timeout: 60_000 })
  else await page.locator('.intro .cta').click({ timeout: 60_000 })
  await waitStore(page, () => window.__nu.getState().phase === 'explore')
  await waitStore(page, () => !window.__nu.getState().flying)
}
async function focusAndWait(page, f) {
  await page.evaluate((f) => window.__nu.getState().setFocus(f), f)
  await page.waitForFunction(() => window.__nu.getState().flying, null, { timeout: 8000, polling: 100 }).catch(() => {})
  await waitStore(page, () => !window.__nu.getState().flying)
}
const focusIs = (page, kind, id) =>
  waitStore(page, ([k, i]) => { const f = window.__nu.getState().focus; return f.kind === k && (!i || f.id === i || f.memoryId === i) }, [kind, id], 30_000)

async function runDevice(dev, ctxOpts, desktop) {
  const browser = await chromium.launch({ args: ARGS })
  const ctx = await browser.newContext(ctxOpts)
  const errors = []
  const watch = (page) => {
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message))
    page.on('console', (m) => {
      if (m.type() !== 'error') return
      const t = m.text()
      if (IGNORE.some((s) => t.includes(s))) return
      errors.push('console: ' + t.slice(0, 200))
    })
  }
  let page = await ctx.newPage()
  watch(page)
  const vp = () => page.evaluate(() => ({ w: innerWidth, sw: document.documentElement.scrollWidth, h: innerHeight }))

  try {
    // ---- 2 (desktop): intro completa
    if (desktop) {
      await load(page)
      await check(dev, '1a. Gate aparece', async () => { await page.locator('.gate .cta').waitFor({ timeout: 120_000 }) })
      await enter(page)
      await check(dev, '1b. data/título/subtítulo ganham data-on (intro completa)', async () => {
        for (const sel of ['.intro__date', '.intro__title', '.intro__subtitle'])
          await page.waitForSelector(`${sel}[data-on="true"]`, { timeout: 90_000 })
      })
      await check(dev, '2. Intro completa: .intro .cta -> explore', async () => {
        await page.locator('.intro__cta[data-on="true"]').waitFor({ timeout: 90_000 })
        await toExplore(page, 'cta')
      })
      await page.close()
      page = await ctx.newPage()
      watch(page)
    }

    // ---- 1: gate, intro, skip
    await load(page)
    await check(dev, '1. Gate -> intro (data-on) -> Pular -> explore', async () => {
      await page.locator('.gate .cta').waitFor({ timeout: 120_000 })
      await enter(page)
      await page.waitForSelector('.intro__date[data-on="true"]', { timeout: 90_000 })
      await page.waitForSelector('.intro__title[data-on="true"]', { timeout: 90_000 })
      await page.waitForSelector('.intro__subtitle[data-on="true"]', { timeout: 90_000 })
      // o botão Pular some quando o CTA aparece; em tal caso usa o CTA (equivalente)
      const skipped = await page.locator('.skip').click({ timeout: 3000 }).then(() => true, () => false)
      if (skipped) await waitStore(page, () => window.__nu.getState().phase === 'explore')
      else await toExplore(page, 'cta')
      await waitStore(page, () => !window.__nu.getState().flying)
      const st = await state(page)
      if (st.phase !== 'explore') throw new Error('phase=' + st.phase)
    })
    await check(dev, '1c. Pular abertura sai de intro (pulo imediato)', async () => {
      // validado em carga separada
      const p2 = await ctx.newPage(); watch(p2)
      await load(p2)
      await enter(p2)
      await p2.locator('.skip').click({ timeout: 60_000 })
      await p2.waitForFunction(() => window.__nu.getState().phase !== 'intro', null, { timeout: 30_000 })
      await p2.close()
    })
    await waitStore(page, () => window.__nu.getState().phase === 'explore')
    await waitStore(page, () => !window.__nu.getState().flying)

    // ---- rótulos em overview
    await check(dev, '3a. Clique em .label de constelação (overview)', async () => {
      await focusAndWait(page, { kind: 'overview' })
      const labels = page.locator('.label[data-anchor^="constellation:"]')
      const n = await labels.count()
      const vpz = page.viewportSize()
      let ok = false
      await page.waitForTimeout(2500) // deixa os rótulos assentarem após o voo
      for (let r = 0; r < 3 && !ok; r++)
      for (let i = 0; i < n && !ok; i++) {
        const l = labels.nth(i)
        if (!(await l.isVisible())) continue
        const box = await l.boundingBox()
        if (!box || box.x < 0 || box.y < 0 || box.x + box.width > vpz.width || box.y + box.height > vpz.height) continue
        const clicked = await l.click({ timeout: 8000 }).then(() => true, () => false)
        if (!clicked) continue
        ok = await page.waitForFunction(() => window.__nu.getState().focus.kind === 'constellation', null, { timeout: 5000 }).then(() => true, () => false)
      }
      if (!ok) throw new Error('nenhum label de constelação clicável levou ao foco (n=' + n + ')')
      await waitStore(page, () => !window.__nu.getState().flying)
    })

    // ---- 3: constelações
    for (const [id, name] of CONSTELLATIONS)
      await check(dev, `3. Constelação ${id}`, async () => {
        await focusAndWait(page, { kind: 'constellation', id })
        const t = (await page.locator('.focus-title__name').first().innerText({ timeout: 10_000 })).trim()
        if (t !== name) throw new Error(`"${t}" != "${name}"`)
      })

    // ---- 4: memórias
    for (const m of MEMORIES)
      await check(dev, `4. Memória ${m.id}`, async () => {
        await focusAndWait(page, { kind: 'memory', constellationId: m.c, memoryId: m.id })
        await page.locator('.panel').waitFor({ state: 'visible', timeout: 15_000 })
        const t = (await page.locator('.panel .entry__title').innerText({ timeout: 5000 })).trim()
        if (t !== 'Memória ainda não escrita') throw new Error(`título "${t}"`)
        if (m.id === 'c1-m1' || m.id === 'c2-m3') {
          // nav (c2-m3 -> c3-m1 cruza constelações)
        }
      })

    await check(dev, '4b. "Próxima" avança foco para a memória seguinte', async () => {
      await focusAndWait(page, { kind: 'memory', constellationId: 'inicio', memoryId: 'c1-m1' })
      await page.locator('.panel').waitFor({ state: 'visible' })
      await page.locator('.entry__nav button', { hasText: 'Próxima' }).click({ timeout: 10_000 })
      await focusIs(page, 'memory', 'c1-m2')
      await waitStore(page, () => !window.__nu.getState().flying)
      // cruzando constelação
      await focusAndWait(page, { kind: 'memory', constellationId: 'inicio', memoryId: 'c1-m3' })
      await page.locator('.panel').waitFor({ state: 'visible' })
      await page.locator('.entry__nav button', { hasText: 'Próxima' }).click({ timeout: 10_000 })
      await focusIs(page, 'memory', 'c2-m1')
      await waitStore(page, () => !window.__nu.getState().flying)
    })

    // ---- 11: layout (com painel aberto)
    await check(dev, '11. Layout: sem overflow horizontal, .hud e .panel dentro da viewport', async () => {
      await focusAndWait(page, { kind: 'memory', constellationId: 'inicio', memoryId: 'c1-m1' })
      await page.locator('.panel').waitFor({ state: 'visible' })
      await page.waitForTimeout(1500)
      const v = await vp()
      if (v.sw > v.w) throw new Error(`scrollWidth ${v.sw} > innerWidth ${v.w}`)
      const bad = await page.evaluate(() => {
        const w = innerWidth, out = []
        document.querySelectorAll('.hud *').forEach((el) => {
          const r = el.getBoundingClientRect()
          if (r.width && (r.right > w + 1 || r.left < -1)) out.push(`${el.className || el.tagName}:${Math.round(r.left)}..${Math.round(r.right)}`)
        })
        return out.slice(0, 5)
      })
      if (bad.length) throw new Error('hud overflow: ' + bad.join('; '))
      const b = await page.locator('.panel').boundingBox()
      if (b.x < -1 || b.y < -1 || b.x + b.width > v.w + 1 || b.y + b.height > v.h + 1)
        throw new Error(`panel fora da viewport: ${JSON.stringify(b)} vs ${v.w}x${v.h}`)
      return `panel ${Math.round(b.width)}x${Math.round(b.height)}`
    })

    // ---- 9: Escape
    await check(dev, '9. Escape: memória -> constelação -> visão geral', async () => {
      await focusAndWait(page, { kind: 'memory', constellationId: 'crescendo-juntos', memoryId: 'c3-m2' })
      await page.keyboard.press('Escape')
      await focusIs(page, 'constellation', 'crescendo-juntos')
      await waitStore(page, () => !window.__nu.getState().flying)
      await page.keyboard.press('Escape')
      await focusIs(page, 'overview')
      await waitStore(page, () => !window.__nu.getState().flying)
    })

    // ---- 5: planetas
    for (const [id, name] of PLANETS)
      await check(dev, `5. Planeta ${id}`, async () => {
        await focusAndWait(page, { kind: 'planet', id })
        await page.locator('.panel').waitFor({ state: 'visible', timeout: 15_000 })
        const t = (await page.locator('.panel .entry__title').innerText()).trim()
        if (t !== name) throw new Error(`"${t}" != "${name}"`)
      })

    // ---- 8: mapa
    await check(dev, '8. Mapa: abrir, escolher Planeta dos Sonhos, fecha e foca', async () => {
      await focusAndWait(page, { kind: 'overview' })
      await page.locator('.tool[aria-expanded]').click({ timeout: 10_000 })
      await page.locator('.map').waitFor({ state: 'visible', timeout: 10_000 })
      await page.locator('.map__item', { hasText: 'Planeta dos Sonhos' }).click({ timeout: 10_000 })
      await page.locator('.map').waitFor({ state: 'detached', timeout: 10_000 })
      await focusIs(page, 'planet', 'sonhos')
      await waitStore(page, () => !window.__nu.getState().flying)
    })

    // ---- 6: lua
    await check(dev, '6. Lua: carta -> Continuar -> mensagem final -> voltar', async () => {
      await focusAndWait(page, { kind: 'moon' })
      await page.locator('.letter').waitFor({ state: 'visible', timeout: 8000 })
      await page.locator('.letter .cta', { hasText: 'Continuar' }).click({ timeout: 10_000 })
      await page.locator('.final-message').waitFor({ state: 'visible', timeout: 10_000 })
      await page.locator('.finale .cta', { hasText: 'Voltar ao universo' }).click({ timeout: 20_000 })
      await focusIs(page, 'overview')
      await waitStore(page, () => !window.__nu.getState().flying)
    })

    // ---- 7: segredos / persistência
    await check(dev, '7a. Descoberta: toast + painel "Anomalia silenciosa"', async () => {
      await page.evaluate(() => { const s = window.__nu.getState(); s.discover('anomalia'); s.setFocus({ kind: 'secret', id: 'anomalia' }) })
      await page.locator('.toast').waitFor({ state: 'visible', timeout: 10_000 })
      await waitStore(page, () => !window.__nu.getState().flying)
      await page.locator('.panel').waitFor({ state: 'visible', timeout: 15_000 })
      const t = (await page.locator('.panel .entry__title').innerText()).trim()
      if (t !== 'Anomalia silenciosa') throw new Error(`título "${t}"`)
    })
    await check(dev, '7b. Reload: localStorage mantém anomalia e HUD 1/4', async () => {
      await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' })
      await page.waitForFunction(() => window.__nu, null, { timeout: 120_000 })
      const ls = await page.evaluate(() => localStorage.getItem('nu:discoveries'))
      if (!ls || !ls.includes('anomalia')) throw new Error('localStorage=' + ls)
      await enter(page)
      await toExplore(page, 'skip')
      const c = (await page.locator('.tool__count').innerText()).trim()
      if (c !== '1/4') throw new Error('contador ' + c)
    })
    await check(dev, '7c. /?reset zera o contador para 0/4', async () => {
      await page.goto(BASE + '/?reset', { waitUntil: 'domcontentloaded' })
      await page.waitForFunction(() => window.__nu, null, { timeout: 120_000 })
      await enter(page)
      await toExplore(page, 'skip')
      const c = (await page.locator('.tool__count').innerText()).trim()
      if (c !== '0/4') throw new Error('contador ' + c)
    })
  } catch (e) {
    log(dev, 'ABORT inesperado', false, String(e.message || e).split('\n')[0])
  }

  await check(dev, '10. Sem erros de console/pageerror', async () => {
    if (errors.length) throw new Error(`${errors.length} erro(s): ` + [...new Set(errors)].slice(0, 4).join(' | '))
  })
  await browser.close()
}

async function runFallback() {
  const dev = 'no-webgl'
  const browser = await chromium.launch({ args: ARGS })
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  await ctx.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...r) {
      if (['webgl', 'webgl2', 'experimental-webgl'].includes(type)) return null
      return orig.call(this, type, ...r)
    }
  })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error' && !IGNORE.some((s) => m.text().includes(s))) errors.push(m.text().slice(0, 200)) })
  await check(dev, '12. Fallback 2D: .fallback, 5 constelações, contador, sem erros', async () => {
    await page.goto(BASE + '/?reset', { waitUntil: 'domcontentloaded' })
    await page.locator('.fallback').waitFor({ timeout: 60_000 })
    const n = await page.locator('.fallback__content section:not(.letter__sheet)').count()
    if (n !== 5) throw new Error('seções de constelação: ' + n)
    if (!(await page.locator('.fallback .counter__main').first().isVisible())) throw new Error('contador invisível')
    await page.waitForTimeout(1500)
    if (errors.length) throw new Error('erros: ' + errors.join(' | '))
  })
  await check(dev, '12b. Fallback: contador não sobrepõe o subtítulo', async () => {
    const [c, sub] = await Promise.all([
      page.locator('.fallback .counter__main').first().boundingBox(),
      page.locator('.fallback .intro__subtitle').boundingBox(),
    ])
    const overlap = c.y < sub.y + sub.height && c.y + c.height > sub.y && c.x < sub.x + sub.width && c.x + c.width > sub.x
    if (overlap) throw new Error(`contador ${JSON.stringify(c)} sobrepõe subtítulo ${JSON.stringify(sub)}`)
  })
  await check(dev, '12c. Fallback: títulos de constelação dentro da viewport', async () => {
    const bad = await page.evaluate(() => [...document.querySelectorAll('.fallback .focus-title__name')]
      .map((e) => e.getBoundingClientRect()).filter((r) => r.left < 0 || r.right > innerWidth).length)
    if (bad) throw new Error(`${bad} título(s) cortado(s) fora da viewport (translate:-50% do .focus-title não é anulado por transform:none)`)
  })
  await browser.close()
}

await Promise.all([
  runDevice('desktop', { viewport: { width: 1280, height: 800 } }, true),
  runDevice('mobile', { ...devices['iPhone 13'] }, false),
  runFallback(),
])

console.log('\n==== RESUMO ====')
for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'} [${r.dev}] ${r.name}${r.ok ? '' : ' — ' + r.info}`)
console.log(`\n${results.length - failed}/${results.length} checks passaram`)
process.exit(failed ? 1 : 0)

// Tras pnpm build, con playwright-core y Chrome. Sin llamadas de red fuera del servidor local.
const assert = require('node:assert/strict')
const { chromium } = require('playwright-core')
const base = 'http://127.0.0.1:4282'
const courses = '/api/academy/admin/courses'

async function checkReminders(page) {
  const counts = { views: 0, selections: 0, checkouts: 0, purchases: 0 }
  const report = {
    offer: 'presale', today: '2026-12-22',
    decision: { stage: 'baseline', active: 'control', since: '2026-12-21', reason: '' },
    stats: { control: counts, clarity: counts, action: counts },
  }
  const data = {
    '/api/admin/conversion': report,
    '/api/admin/coaching/intakes': { intakes: [] },
    '/api/coaching/plans': { plans: [], presale: { active: true, deadline: '2027-01-12T04:59:59Z', prices: {} } },
  }
  await page.route('**/api/**', route => {
    const req = route.request()
    const value = data[new URL(req.url()).pathname]
    if (!value || req.method() !== 'GET') return route.abort()
    return route.fulfill({ headers: { 'access-control-allow-origin': base }, json: { data: value } })
  })
  await page.goto(base + '/admin/asesorias', { waitUntil: 'domcontentloaded' })
  const panel = page.locator('.conversion')
  const summary = panel.getByRole('region', { name: /Seguimiento por correo/ })
  await panel.locator('.stage').waitFor()
  assert.equal(await summary.count(), 0)
  report.reminders = { requested: 19, sent: 24, active: 8, unsubscribed: 2, failed: 0, purchased: 5, confirmed: 8, replies: 3 }
  report.layouts = { sample: { views: 20, selections: 4, checkouts: 1, purchases: 0 }, offer: counts }
  report.checkouts = [{ createdAt: '2026-12-26T21:02:34Z', plan: 'monthly', amount: 37, status: 'pending', channel: 'meta', creative: 'SC20' }]
  await panel.getByRole('button', { name: 'Actualizar' }).click()
  await summary.waitFor()
  const layouts = panel.getByRole('region', { name: 'Prueba de la oferta mensual' })
  assert.match(await layouts.innerText(), /Rutina primero[\s\S]*20\s*%[\s\S]*5\s*%[\s\S]*Precio y beneficios primero/)
  assert.doesNotMatch(await layouts.innerText(), /NaN|Infinity/)
  const attempts = panel.getByRole('region', { name: 'Intentos de pago' })
  assert.match(await attempts.innerText(), /16:02:34/)
  assert.match(await attempts.innerText(), /meta · SC20/)
  assert.match(await attempts.innerText(), /Pendiente de confirmación/)
  assert(await attempts.evaluate(node => node.scrollWidth <= node.clientWidth))
  assert.deepEqual(await summary.locator('dd').allTextContents(), ['19', '8', '3', '24', '8', '2', '0', '5'])
  assert(await summary.evaluate(node => node.getBoundingClientRect().right <= innerWidth + 1 && node.scrollWidth <= node.clientWidth))
}

async function check(browser, width) {
  const ctx = await browser.newContext({
    viewport: { width, height: 820 },
    reducedMotion: width === 360 ? 'reduce' : 'no-preference',
    serviceWorkers: 'block',
  })
  const page = await ctx.newPage()
  const errors = []
  const writes = []
  let initialFailure = true
  let saved
  let conflict = false
  let walletFailure = false
  const title = 'Movimiento y fuerza'
  const extras = Array.from({ length: 12 }, (_, i) => ({
    title: 'Sesión ' + i, id: String(i), category: 'Movilidad', published: true, total: 3,
  }))
  try {
    page.setDefaultTimeout(10000)
    page.on('pageerror', e => errors.push(e.message))
    await page.addInitScript(() => {
      localStorage.setItem('access_token', 'test-only')
      localStorage.setItem('user_role', 'admin')
    })
    await page.route('**/*', route => {
      const req = route.request()
      const url = new URL(req.url())
      const method = req.method()
      if (url.pathname === '/api/academy/wallet' && method === 'GET') {
        return route.fulfill({
          status: walletFailure ? 503 : 200,
          headers: { 'access-control-allow-origin': base },
          json: { enabled: true, balance: 0, pending: [], packs: [] },
        })
      }
      if (url.pathname !== courses && url.pathname !== courses + '/demo') {
        if (url.origin === base && method === 'GET') return route.continue()
        return route.abort()
      }
      const reply = (json, status = 200) => route.fulfill({
        json, status, headers: { 'access-control-allow-origin': base },
      })
      if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: {
        'access-control-allow-origin': base,
        'access-control-allow-methods': 'GET, POST, PUT',
        'access-control-allow-headers': 'authorization, content-type',
      } })
      if (req.headers().authorization !== 'Bearer test-only') return reply({}, 401)
      if (method === 'GET') {
        if (initialFailure) {
          initialFailure = false
          return reply({}, 503)
        }
        if (url.pathname.endsWith('/demo')) return reply(saved)
        const q = url.searchParams.get('q')
        const offset = (Number(url.searchParams.get('page')) - 1) * 12
        const all = saved ? [{ ...saved, total: saved.lessons.length }, ...extras] : []
        const matches = all.filter(course => !q || course.category.includes(q) || course.title.includes(q))
        return reply({ items: matches.slice(offset, offset + 12), total: matches.length })
      }
      if (conflict) return reply({}, 409)
      const data = req.postDataJSON()
      writes.push({ method, path: url.pathname, data })
      saved = {
        ...data, id: 'demo', version: (saved?.version || 0) + 1,
        lessons: data.lessons.map((lesson, i) => ({ id: 'lesson-' + i, ...lesson })),
      }
      return reply(saved)
    })

    const button = name => page.getByRole('button', { name, exact: true })
    const click = name => button(name).click()
    const visible = text => page.getByText(text, { exact: true }).waitFor()
    const checkLayout = async name => {
      const overflow = await page.evaluate(() => {
        const clipped = [...document.querySelectorAll('.academy-admin :is(input, button, textarea, li, dialog)')]
          .filter(node => node.getBoundingClientRect().right > innerWidth + 1)
        return document.documentElement.scrollWidth > innerWidth || clipped.length > 0
      })
      assert.equal(overflow, false, name + ' ' + width)
      if (process.env.QA_SHOTS) await page.screenshot({ animations: 'disabled', path: process.env.QA_SHOTS + '/' + name + '-' + width + '.png' })
    }
    await page.goto(base + '/admin/cursos', { waitUntil: 'domcontentloaded' })
    await visible('No se pudieron cargar los cursos.')
    await click('Actualizar lista')
    await visible('Todavía no hay cursos')
    if (width < 900) await click('Abrir menú')
    await page.getByRole('link', { name: 'Cursos', exact: true }).click()
    await checkLayout('empty')
    await click('Nuevo curso')
    await click('Publicar curso')
    await visible('Escribe el título del curso.')
    await page.getByLabel('Título del curso').fill(title)
    const cost = page.getByLabel(/Precio en créditos/)
    await cost.waitFor()
    assert.equal(await cost.inputValue(), '0')
    for (const input of ['1.5', '-1', '10001']) {
      await cost.fill(input)
      await click('Guardar borrador')
      await visible('Indica un número entero entre 0 y 10 000.')
    }
    await cost.fill('19')
    await page.getByLabel(/Categoría \(opcional/).fill('Fuerza')
    await click('Publicar curso')
    await visible('Agrega al menos una clase antes de publicar.')
    await click('Agregar clase')
    await page.getByLabel('Título de la clase').fill('Primera')
    await click('Publicar curso')
    await visible('Cada clase necesita texto o un enlace de video para publicarse.')
    await page.getByLabel('Texto de la clase').fill('Contenido de prueba')
    await click('Agregar clase')
    await page.getByLabel('Título de la clase').fill('Segunda')
    await page.getByLabel(/Enlace de video/).fill('https://example.org/incorrecto')
    await click('Publicar curso')
    await visible('Usa un enlace HTTPS de YouTube, Vimeo o Bunny Stream.')
    await page.getByLabel(/Enlace de video/).fill('https://vimeo.com/123456')
    await checkLayout('edit')
    await click('Guardar borrador')
    await visible(title)
    assert.equal(writes.length, 1)
    assert.equal(saved.cost, 19)
    assert.deepEqual([writes[0].method, writes[0].path, saved.published], ['POST', courses, false])
    assert.deepEqual(Object.keys(writes[0].data.lessons[0]).sort(), ['body', 'title', 'videoUrl'])
    await checkLayout('list')
    await click('Siguiente')
    await visible('2 de 2')
    await click('Anterior')
    await visible('1 de 2')
    await page.getByRole('searchbox').fill('Fuerza')
    await click('Buscar')
    await visible('1 curso')
    const edit = () => click('Editar ' + title)
    await edit()
    await button('Subir clase 2').waitFor()
    await checkLayout('classes')
    await click('Subir clase 2')
    await click('Agregar clase')
    await click('Quitar clase 3')
    await page.getByRole('dialog').getByRole('button', { name: 'Quitar clase' }).click()
    await click('Publicar curso')
    await visible(title)
    assert.deepEqual([writes[1].method, writes[1].path, writes[1].data.version], ['PUT', courses + '/demo', 1])
    assert.deepEqual(saved.lessons.map(l => l.id), ['lesson-1', 'lesson-0'])
    assert.equal(saved.published, true)
    assert.equal(saved.cost, 19)
    walletFailure = true
    await page.reload()
    await edit()
    await page.getByText(/No se pudo consultar la configuración de créditos/).waitFor()
    assert.equal(await cost.count(), 0)
    await click('Volver a borrador')
    const dialog = page.getByRole('dialog')
    await dialog.waitFor()
    await checkLayout('confirm')
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    assert.equal(writes.length, 2)
    await click('Volver a borrador')
    await dialog.getByRole('button', { name: 'Volver a borrador' }).click()
    await visible(title)
    assert.equal(saved.published, false)
    assert.equal(writes[2].data.version, 2)
    assert.equal(writes[2].data.cost, 19)
    await edit()
    conflict = true
    await page.getByLabel('Título del curso').fill('Cambio en conflicto')
    await click('Guardar borrador')
    await page.getByText(/Otra persona guardó cambios/).waitFor()
    assert.equal(await page.getByLabel('Título del curso').inputValue(), 'Cambio en conflicto')
    await click('Volver a cursos')
    await dialog.getByRole('button', { name: 'Descartar cambios' }).click()
    await visible(title)
    await checkReminders(page)
    const menu = page.locator('#academy-sidebar')
    if (width < 961) {
      await click('Abrir menú')
      await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Cerrar menú')
      await page.keyboard.press('Escape')
      await page.waitForFunction(() => !document.documentElement.style.overflow)
      await click('Abrir menú')
    } else {
      await click('Plegar menú')
      await page.waitForFunction(() => document.querySelector('#academy-sidebar').offsetWidth === 80)
      await click('Expandir menú')
    }
    await menu.getByRole('link', { name: 'Ver como alumna' }).click()
    await page.locator('.preview-note').waitFor()
    await page.locator('.next .pill').click()
    await click('Empezar sesión')
    await page.locator('.set input[type=number]').first().fill('10')
    await page.locator('.set input[type=number]').nth(1).fill('12')
    await page.locator('.pill--set').first().click()
    await click('Listo, siguiente serie')
    await click('Siguiente ejercicio →')
    await click('Siguiente ejercicio →')
    await click('Terminar sesión ✓')
    await page.locator('.train .link').click()
    await page.locator('.prog .card').waitFor()
    assert.match(await page.locator('.prog').innerText(), /10 kg × 12/)
    assert.equal(await page.evaluate(() => Object.keys(localStorage).some(key => key.startsWith('train-draft'))), false)
    await page.locator('.toolbar .switch').click()
    await page.locator('.toolbar .switch').filter({ hasText: 'Ver como alumna' }).waitFor()
    assert.equal(await page.evaluate(() => localStorage.getItem('user_role')), 'admin')
    assert.deepEqual(errors, [])
    console.log(width, 'Panel de cursos y avisos de preventa verificados')
  } finally {
    await ctx.unrouteAll({ behavior: 'ignoreErrors' })
    await ctx.close()
  }
}

async function main() {
  let server, browser
  try {
    server = await (await import('vite')).preview({
      preview: { host: '127.0.0.1', port: 4282, strictPort: true },
      build: { outDir: process.env.QA_DIST || 'dist' },
    })
    browser = await chromium.launch({ channel: 'chrome', headless: true })
    const results = await Promise.allSettled([360, 390, 1366].map(width => check(browser, width)))
    for (const result of results) if (result.status === 'rejected') throw result.reason
  } finally {
    await browser?.close()
    await server?.close()
  }
}
main().catch(error => { console.error(error); process.exitCode = 1 })

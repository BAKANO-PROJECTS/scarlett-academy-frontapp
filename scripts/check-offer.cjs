// Ejecutar contra la compilación local o, con LIVE=true, solo en lectura contra producción.
const assert = require('node:assert/strict')
const { chromium } = require('playwright-core')
const live = process.env.LIVE === 'true'
const cutoff = Date.parse('2027-01-12T00:00:00-05:00')
const rows = [
  ['monthly', 1, 37, 37],
  ['quarterly', 3, 97, 111],
  ['semester', 6, 177, 246],
  ['annual', 12, 297, 397],
]
function offer(sale) {
  return {
    presale: { active: sale, onlyPresale: sale, deadline: new Date(cutoff - 1).toISOString() },
    plans: rows.map(([id, months, promo, regularPrice]) => ({
      id, months, price: sale ? promo : regularPrice, regularPrice,
      available: !sale || id !== 'monthly', isPresale: sale && id !== 'monthly',
    })),
  }
}
async function check(browser, base, width, sale) {
  const ctx = await browser.newContext({
    viewport: { width, height: 820 }, timezoneId: 'America/Guayaquil',
    reducedMotion: width === 360 ? 'reduce' : 'no-preference', serviceWorkers: 'block',
  })
  const errors = []
  const reminders = []
  try {
    const page = await ctx.newPage()
    page.setDefaultTimeout(18000)
    if (!live) await page.clock.setFixedTime(new Date(cutoff + (sale ? -60000 : 60000)))
    page.on('pageerror', e => errors.push(e.name))
    await page.route('**/*', route => {
      const req = route.request()
      const url = new URL(req.url())
      if (!live && req.method() === 'POST' && url.pathname === '/api/coaching/reminders') {
        reminders.push(req.postDataJSON())
        if (reminders.length === 1) return route.fulfill({ status: 503, json: {} })
        return route.fulfill({ status: 202, json: { data: { accepted: true } } })
      }
      if (!['GET', 'OPTIONS', 'HEAD'].includes(req.method())) return route.abort()
      if (url.pathname === '/api/coaching/plans') {
        if (!live) return route.fulfill({ json: { data: offer(sale) } })
        if (url.origin === 'https://scarlett-academy-backapp.vercel.app') return route.continue()
      }
      // Sin Meta, analítica, SDK de pago, servicios externos ni escrituras.
      return url.origin === base ? route.continue() : route.abort()
    })
    await page.goto(base + '/?utm_source=control', { waitUntil: 'domcontentloaded' })
    const visible = offer(sale).plans.filter(p => p.available)
    const link = id => page.locator('[data-plan="' + id + '"]')
    await link('semester').waitFor()
    assert.equal(await page.locator('[data-plan]').count(), visible.length)
    const text = await page.locator('#precios').innerText()
    if (sale) {
      assert.match(text, /11 de enero de 2027 a las 23:59/)
      assert.match(text, /12 de enero/)
    } else assert.doesNotMatch(text, /preventa/i)
    assert.equal(await page.locator('#presale-email').count(), sale ? 1 : 0)
    const checkWidth = async () => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await checkWidth()
    const settled = () => page.waitForFunction(() => !document.documentElement.dataset.pageMotion)
    const direct = page.locator('.hero .buy')
    const duration = page.locator('.durations label')
    assert.equal(await duration.count(), visible.length)
    for (const [index, plan] of visible.entries()) {
      await duration.nth(index).click()
      const href = new URL(await direct.getAttribute('href'), base)
      assert.equal(href.pathname, '/asesorias')
      assert.equal(href.searchParams.get('comprar'), plan.id)
      assert.equal(href.searchParams.get('utm_source'), 'control')
      assert.ok((await direct.innerText()).includes('$' + plan.price + ' USD'))
    }
    await direct.click()
    await page.locator('#vip-name').waitFor()
    await settled()
    assert.equal(new URL(page.url()).searchParams.get('comprar'), 'annual')
    assert.ok((await page.locator('.heading').innerText()).includes('$' + visible.at(-1).price + ' USD'))
    assert.equal(await page.locator('#vip-renew').isChecked(), false)
    const welcome = page.locator('.welcome')
    await welcome.getByRole('button', { name: 'En gimnasio', exact: true }).click()
    assert.match(await welcome.locator('img').getAttribute('src'), /bienvenida\/gym-/)
    assert.equal(await welcome.locator('video').count(), 0)
    if (!live) {
      // Fallo de red simulado. El texto y el formulario siguen disponibles.
      await welcome.locator('.cover').click()
      await welcome.locator('[role=alert]').waitFor()
      await welcome.locator('details p').waitFor()
    }
    await welcome.locator('.welcome-top button').click()
    // Dejar que termine el desplazamiento al formulario antes de volver atrás.
    await page.waitForFunction(async () => {
      const field = document.querySelector('#vip-name')
      const { top, bottom } = field.getBoundingClientRect()
      if (field !== document.activeElement || top < 0 || bottom > innerHeight) return false
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      return top === field.getBoundingClientRect().top
    })
    assert.equal(await page.locator('#vip-renew').isChecked(), false)
    assert.equal(await page.locator('#vip-terms').isChecked(), false)
    await page.goBack({ waitUntil: 'domcontentloaded' })
    await link('semester').waitFor()
    await settled()
    await page.locator('.hero .compare').click()
    await page.waitForFunction(() => Math.abs(document.querySelector('#precios').getBoundingClientRect().top) < 12)
    for (const { id, price, regularPrice } of visible) {
      const card = await link(id).locator('..').innerText()
      assert(card.includes('$' + price) && card.includes('$' + regularPrice))
      await link(id).scrollIntoViewIfNeeded()
      const before = await page.evaluate(() => scrollY)
      await link(id).click()
      await page.locator('#vip-name').waitFor()
      await settled()
      assert.equal(await page.evaluate(() => scrollY), 0)
      const params = new URL(page.url()).searchParams
      assert.equal(params.get('comprar'), id)
      assert.equal(params.get('utm_source'), 'control')
      assert((await page.locator('.heading').innerText()).includes('$' + price + ' USD'))
      assert.equal(await page.locator('.reminder button').count(), sale ? 1 : 0)
      assert.equal(await page.locator('#vip-renew').isChecked(), false)
      assert.equal(await page.locator('#vip-terms').isChecked(), false)
      const guided = id === 'semester' || id === 'annual'
      assert.equal(await welcome.count(), guided ? 1 : 0)
      if (guided) {
        assert.match(await welcome.innerText(), id === 'annual' ? /6 sesiones individuales/ : /reunión grupal al mes/)
        assert.match(await welcome.locator('img').getAttribute('src'), /bienvenida\/casa-/)
      }
      await checkWidth()
      await page.goBack({ waitUntil: 'domcontentloaded' })
      await link('semester').waitFor()
      await settled()
      await page.waitForFunction(y => Math.abs(scrollY - y) < 3, before)
    }
    // La selección y el formulario comparten la ruta /asesorias.
    await link('semester').click()
    await page.locator('.checkout .back').click()
    await page.locator('.selector').waitFor()
    await settled()
    await link('quarterly').click()
    await page.locator('#vip-name').waitFor()
    await settled()
    assert.equal(new URL(page.url()).searchParams.get('comprar'), 'quarterly')
    if (!live && sale) {
      const button = page.locator('.reminder button')
      const email = page.locator('#vip-email')
      const ready = () => page.locator('.reminder button:disabled').filter({ hasText: 'Solicitud recibida' }).waitFor()
      const address = 'alumna@example.invalid'
      await email.fill('incompleto')
      await button.click()
      await page.locator('.reminder [role=alert]').waitFor()
      await email.fill(address.toUpperCase())
      await email.blur()
      assert.deepEqual(reminders, [])
      await button.click()
      await page.locator('.reminder [role=alert]').filter({ hasText: 'Inténtalo' }).waitFor()
      await button.evaluate(btn => { btn.click(); btn.click() })
      await ready()
      const expected = { email: address, plan: 'quarterly', source: 'checkout', consent: true }
      assert.deepEqual(reminders, [expected, expected])
      assert.equal(await page.locator('#vip-terms').isChecked(), false)
      assert.equal(await page.locator('#vip-renew').isChecked(), false)
      assert.equal(await page.locator('#vip-checkout .submit').isEnabled(), true)
      await checkWidth()
      await page.locator('.checkout .back').click()
      const field = page.locator('#presale-email')
      await field.fill(address)
      await ready()
      await page.goto(base + '/#precios', { waitUntil: 'domcontentloaded' })
      await field.fill('otra@example.invalid')
      await field.blur()
      assert.equal(reminders.length, 2)
      await button.click()
      await ready()
      assert.deepEqual(reminders[2], { email: 'otra@example.invalid', source: 'plans', consent: true })
      assert.equal(reminders.length, 3)
      await checkWidth()
    }
    assert.deepEqual(errors, [])
    console.log(width, sale ? 'Preventa' : 'Normal', visible.map(p => p.price))
  } finally {
    await ctx.unrouteAll({ behavior: 'ignoreErrors' })
    await ctx.close()
  }
}
async function checkLegalPages(browser, base) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })
  try {
    await page.route('**/*', route => {
      const req = route.request()
      return req.method() === 'GET' && new URL(req.url()).origin === base ? route.continue() : route.abort()
    })
    for (const path of ['/terminos', '/politicas-privacidad', '/aviso-legal']) {
      await page.goto(base + path, { waitUntil: 'domcontentloaded' })
      await page.locator('#app h1').waitFor({ state: 'visible', timeout: 10000 })
      assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), 'https://scarlettcordova.com' + path)
    }
    console.log('Términos, privacidad y aviso legal visibles')
  } finally {
    await page.close()
  }
}

async function checkWelcome(browser, base) {
  const page = await browser.newPage({ viewport: { width: 360, height: 800 }, serviceWorkers: 'block' })
  let account
  try {
    page.setDefaultTimeout(8000)
    await page.addInitScript(() => {
      localStorage.setItem('access_token', 'test-only')
      localStorage.setItem('user_role', 'user')
    })
    await page.route('**/*', route => {
      const req = route.request()
      const url = new URL(req.url())
      if (req.method() !== 'GET') return route.abort()
      if (url.pathname === '/api/coaching/mine') return route.fulfill({ json: { data: account } })
      if (url.pathname === '/api/training/plan') return route.fulfill({ json: { data: { plan: null } } })
      if (url.pathname === '/api/coaching/plans') return route.fulfill({ json: { data: offer(true) } })
      return url.origin === base ? route.continue() : route.abort()
    })
    for (const [plan, place, clip, pending] of [
      ['Semestral', 'home_equipment', 'casa'], ['Anual VIP', 'gym', 'gym'],
      ['Trimestral', 'gym', null], ['Anual VIP', 'gym', null, true],
    ]) {
      account = {
        name: 'Demo', accessUntil: '2099-01-01', pendingIntake: pending ? {} : null,
        intake: { plan, status: 'paid', answers: { place, goal: '', days: '4' } },
      }
      await page.goto(base + '/app', { waitUntil: 'domcontentloaded' })
      await page.locator('.mine .hello').waitFor()
      const cover = page.locator('.welcome img')
      if (clip) assert((await cover.getAttribute('src')).includes('/bienvenida/' + clip + '-'))
      else assert.equal(await cover.count(), 0)
    }
    await page.evaluate(() => {
      localStorage.setItem('coaching-intake-saved', JSON.stringify({ intakeId: 'demo', suggestedPlan: 'semester', name: 'Demo' }))
    })
    await page.goto(base + '/asesorias', { waitUntil: 'domcontentloaded' })
    await page.locator('label[for=plan-annual]').click()
    await page.locator('.welcome').waitFor()
    await page.locator('label[for=plan-quarterly]').click()
    await page.locator('.welcome').waitFor({ state: 'detached' })
    console.log('Bienvenida verificada en Mi asesoría y en el formulario guardado')
  } finally {
    await page.close()
  }
}

async function main() {
  let server, browser
  try {
    const base = live ? 'https://scarlettcordova.com' : 'http://127.0.0.1:4279'
    if (!live) server = await (await import('vite')).preview({ preview: { host: '127.0.0.1', port: 4279, strictPort: true } })
    browser = await chromium.launch({ channel: 'chrome', headless: true })
    if (!live) await checkWelcome(browser, base)
    await checkLegalPages(browser, base)
    for (const sale of live ? [Date.now() < cutoff] : [true, false]) {
      const results = await Promise.allSettled([360, 390, 1366].map(width => check(browser, base, width, sale)))
      for (const result of results) if (result.status === 'rejected') throw result.reason
    }
  } finally {
    await browser?.close()
    await server?.close()
  }
}
main().catch(e => { console.error(e); process.exitCode = 1 })

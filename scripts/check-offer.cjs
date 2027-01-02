// Ejecutar contra la compilación local o, con LIVE=true, solo en lectura contra producción.
const assert = require('node:assert/strict')
const { chromium } = require('playwright-core')
const live = process.env.LIVE === 'true'
const cutoff = Date.parse('2027-01-12T00:00:00-05:00')
const launch = Date.parse('2027-01-11T00:00:00-05:00')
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
      available: id !== 'semester', isPresale: sale && id !== 'semester', bonusDays: sale && id === 'monthly' ? 7 : 0,
    })),
  }
}
async function check(browser, base, width, sale) {
  const ctx = await browser.newContext({
    viewport: { width, height: 820 }, timezoneId: 'America/Guayaquil',
    reducedMotion: width === 360 ? 'reduce' : 'no-preference', serviceWorkers: 'block',
  })
  const errors = []
  try {
    const page = await ctx.newPage()
    page.setDefaultTimeout(18000)
    if (!live) await page.clock.setFixedTime(new Date(sale ? launch - 60000 : cutoff + 60000))
    page.on('pageerror', e => errors.push(e.name))
    await page.route('**/*', route => {
      const req = route.request()
      const url = new URL(req.url())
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
    await link('annual').waitFor()
    assert.equal(await page.locator('[data-plan]').count(), visible.length)
    const benefits = page.locator('.hero .buy + .benefits')
    assert.deepEqual(await benefits.locator('dt').allTextContents(), ['Lett’S lift', 'Lett’S eat', 'Lett’S talk'])
    assert.match(await benefits.innerText(), /videos pregrabados.*No hay clases en vivo/)
    assert.match(await benefits.innerText(), /Reina VIP.*videollamada grupal mensual/)
    assert.match(await benefits.innerText(), /Comunidad privada en Telegram/)
    assert.match(await page.locator('.pitch').innerText(), /¿Qué es Lett’S\?[\s\S]*Te preparo tu rutina y tu guía nutricional/)
    assert.equal(new URL(await page.locator('.perks a').evaluate(a => a.href)).pathname, '/rutina')
    const text = await page.locator('#precios').innerText()
    if (sale) {
      assert.match(text, /11 de enero de 2027 a las 23:59/)
      assert.match(text, /12 de enero/)
    } else assert.doesNotMatch(text, /preventa/i)
    assert.equal(await page.locator('input[type=email], .reminder').count(), 0)
    const labels = { quarterly: 'Reina', annual: 'Reina VIP', monthly: 'Corona' }
    assert.deepEqual(await page.locator('#precios h3').allTextContents(), ['Reina', 'Reina VIP', 'Corona'])
    assert.equal(await page.locator('#precios .fa-crown').count(), 3)
    assert.equal(await page.locator('.durations .fa-crown').count(), 3)
    const checkWidth = async () => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await checkWidth()
    const settled = () => page.waitForFunction(() => !document.documentElement.dataset.pageMotion)
    const direct = page.locator('.hero .buy')
    const checkPayment = async (container) => {
      const trust = container.locator('.payment-trust')
      assert.match(await trust.innerText(), /Pago seguro con PayPhone/)
      const cards = trust.locator('img')
      assert.deepEqual(await cards.evaluateAll(images => images.map(img => img.alt)), ['Visa', 'Mastercard'])
      await cards.evaluateAll(images => Promise.all(images.map(img => img.decode())))
    }
    assert.match(await page.locator('.hero .hint').innerText(), /Puedes cancelar la renovación cuando quieras/)
    const duration = page.locator('.durations label')
    const featured = ['quarterly', 'annual', 'monthly']
    assert.deepEqual(await duration.locator('input').evaluateAll(inputs => inputs.map(i => i.value)), featured)
    assert.equal(await page.locator('.durations input:checked').inputValue(), 'quarterly')
    assert.equal(await page.locator('.mast img').getAttribute('alt'), 'Lett’s')
    assert.deepEqual(await page.locator('[data-plan]').evaluateAll(nodes => nodes.map(n => n.dataset.plan)),
      ['quarterly', 'annual', 'monthly'])
    for (const id of featured) {
      const plan = visible.find(p => p.id === id)
      await duration.filter({ has: page.locator(`input[value="${id}"]`) }).click()
      const href = new URL(await direct.getAttribute('href'), base)
      assert.equal(href.pathname, '/asesorias')
      assert.equal(href.searchParams.get('comprar'), plan.id)
      assert.equal(href.searchParams.get('utm_source'), 'control')
      assert.ok((await direct.innerText()).includes('$' + plan.price + ' USD'))
    }
    await duration.filter({ has: page.locator('input[value="annual"]') }).click()
    await direct.click()
    await page.locator('#vip-name').waitFor()
    await settled()
    assert.equal(new URL(page.url()).searchParams.get('comprar'), 'annual')
    assert.ok((await page.locator('.heading').innerText()).includes('$' + visible.at(-1).price + ' USD'))
    assert.equal(await page.locator('#vip-checkout input[type=checkbox]').count(), 1)
    await page.goBack({ waitUntil: 'domcontentloaded' })
    const alternative = page.locator('dialog.alternative[open]')
    await alternative.waitFor()
    assert.ok((await alternative.innerText()).includes('$37 USD'))
    assert.match(await alternative.innerText(), /Corona · Mensual/)
    await checkPayment(alternative)
    assert.equal(await alternative.locator('.skip').innerText(), 'Volver a los planes')
    await page.keyboard.press('Escape')
    await alternative.waitFor({ state: 'hidden' })
    await link('annual').waitFor()
    await settled()
    await page.evaluate(() => document.fonts.ready)
    await page.locator('.hero .compare').click()
    await page.waitForFunction(() => Math.abs(document.querySelector('#precios').getBoundingClientRect().top) < 12)
    for (const { id, price, regularPrice } of visible) {
      const card = await link(id).locator('..').innerText()
      assert(card.includes('$' + price) && card.includes('$' + regularPrice))
      assert.match(card, /Entrenamiento personalizado/)
      assert.match(card, /Guía nutricional/)
      assert.equal(card.includes('Telegram'), id !== 'monthly')
      assert.equal(card.includes('Videollamada'), id === 'annual')
      assert.match(card, { quarterly: /Vive como reina/, annual: /Tu año de reina, conmigo de cerca/, monthly: /Ponte la corona/ }[id])
      if (id === 'monthly') {
        assert.equal(card.includes('semana extra'), sale)
        assert.doesNotMatch(card, /ahorras \$0/i)
      }
      // Playwright puede desplazar la página de nuevo al hacer clic. Medir justo
      // antes de que el router guarde la posición de la lista en el historial.
      await link(id).evaluate(node => {
        node.addEventListener('click', () => { window.positionBeforeCheckout = scrollY }, { capture: true, once: true })
      })
      await link(id).click()
      const before = await page.evaluate(() => window.positionBeforeCheckout)
      assert.ok(Number.isFinite(before))
      await page.locator('#vip-name').waitFor()
      await settled()
      assert.equal(await page.evaluate(() => scrollY), 0)
      assert.equal(await page.locator('.welcome, #vip-checkout video').count(), 0)
      const params = new URL(page.url()).searchParams
      assert.equal(params.get('comprar'), id)
      assert.equal(params.get('utm_source'), 'control')
      assert((await page.locator('.heading').innerText()).includes('$' + price + ' USD'))
      assert.equal(await page.locator('.heading h1').innerText(), labels[id])
      if (id === 'monthly' && sale) {
        assert.match(await page.locator('.deadline').innerText(), /7 días extra/)
        assert.match(await page.locator('.deadline').innerText(), Date.now() >= launch && live ? /Empezamos hoy/ : /Empezamos el 11 de enero/)
        if (!live || Date.now() < launch) assert.match(await page.locator('#charge-info').innerText(), /18 de febrero/)
      }
      assert.equal(await page.locator('#vip-checkout .reminder').count(), 0)
      assert.equal(await page.locator('#vip-checkout input[type=checkbox]').count(), 1)
      const period = { monthly: 'cada mes', quarterly: 'cada 3 meses', annual: 'cada año' }
      assert.ok((await page.locator('.heading').innerText()).includes(period[id]))
      const charge = await page.locator('#charge-info').innerText()
      assert.ok(charge.includes(`Pagas $${price} hoy.`))
      assert.ok(charge.includes(`renovación automática de $${price} ${period[id]}.`))
      assert.equal(await page.locator('#vip-checkout .submit').innerText(), `Continuar a PayPhone · $${price}`)
      assert.equal(await page.locator('#cancel-info').innerText(), 'Cancela cuando quieras.')
      await checkPayment(page.locator('#vip-checkout'))
      assert.equal(await page.locator('.checkout .exit').count(), 0)
      assert.equal(await page.locator('.checkout .back').innerText(), 'Volver a los planes')
      assert.equal(await page.locator('#vip-terms').isChecked(), false)
      assert.doesNotMatch(await page.locator('#vip-checkout').innerText(), /Recibir correos de Scarlett/)
      assert.match(await page.locator('#vip-checkout .followup-note').innerText(), /3 recordatorios diarios.*72 horas.*baja/)
      await checkWidth()
      await page.goBack({ waitUntil: 'domcontentloaded' })
      await link('annual').waitFor()
      await settled()
      await page.evaluate(() => document.fonts.ready)
      await page.waitForFunction(y => Math.abs(scrollY - y) < 3, before)
    }
    // La selección y el formulario comparten la ruta /asesorias.
    await link('annual').click()
    await page.locator('.checkout .back').click()
    await page.locator('.selector').waitFor()
    await settled()
    assert.equal(await page.locator('input[type=email], .reminder').count(), 0)
    await link('quarterly').click()
    await page.locator('#vip-name').waitFor()
    await settled()
    assert.equal(new URL(page.url()).searchParams.get('comprar'), 'quarterly')
    assert.equal(await page.locator('#vip-terms').isChecked(), false)
    assert.equal(await page.locator('#vip-checkout input[type=checkbox]').count(), 1)
    assert.equal(await page.locator('#vip-checkout .submit').isEnabled(), true)
    await checkWidth()
    assert.deepEqual(errors, [])
    if (sale) {
      const campaigns = [
        ['SC1', 'progreso', 'oferta'], ['SC2', 'casa', 'plan'], ['SC13', 'gluteos', 'plan'],
        ['SC16', 'gym', 'plan'], ['SC20', 'gym', 'oferta'], ['SC22', 'casa', 'oferta'],
        ['SC29', 'gluteos', 'plan'], ['SC22V', 'gluteos', 'plan'], ['SC23', 'gym', 'plan'], ['SC24', 'progreso', 'plan'],
        ['RT1', 'gym', 'oferta'],
      ]
      for (const [code, focus, anchor] of campaigns) {
        await page.goto(base + '/preventa?plan=monthly&enfoque=' + focus + '&utm_source=meta&utm_content=' + code + '#' + anchor)
        const button = page.locator(anchor === 'plan' ? '.sample-offer .action' : '.hero .buy')
        await button.waitFor()
        await page.waitForFunction(() => !document.documentElement.dataset.pageMotion)
        await page.evaluate(() => document.fonts.ready)
        assert.match(await button.innerText(), /Reservar por \$37 USD hoy/)
        const notice = page.locator(anchor === 'plan' ? '.sample-offer small' : '.hero .hint')
        assert.match(await notice.innerText(), /Puedes cancelar la renovación cuando quieras/)
        if (code !== 'RT1') assert.match(await notice.innerText(), live && Date.now() >= launch ? /7 días extra/ : /18 de febrero/)
        if (code === 'SC24') {
          assert.match(await page.locator('#sample-title').innerText(), /en la casa/)
          assert.match(await page.locator('#plan table').innerText(), /Sentadilla con mancuerna/)
        }
        if (code === 'RT1') {
          assert.match(await page.locator('.hero .pitch .campaign-title').innerText(), /7 días gratis/)
          assert.match(await page.locator('.hero .included').innerText(), /Pagas \$37 hoy/)
          assert.match(await notice.innerText(), /\$37 al mes con renovación automática/)
          assert.match(await notice.innerText(), /Mi cuenta → Pagos/)
        }
        assert.equal(await page.locator('input[type=email], .reminder').count(), 0)
        const url = new URL(await button.evaluate(node => node.href))
        assert.equal(url.searchParams.get('utm_content'), code)
        assert.equal(url.searchParams.get('comprar'), 'monthly')
        await checkWidth()
        if (width < 500) {
          await page.waitForFunction(selector => {
            const rect = document.querySelector(selector).getBoundingClientRect()
            return rect.top >= 0 && rect.bottom <= innerHeight
          }, anchor === 'plan' ? '.sample-offer .action' : '.hero .buy')
        }
        assert.doesNotMatch(await page.locator('.vip').innerText(), /sin equipo|sin implementos|una silla/i)
        if (code === 'SC22V') {
          await button.click()
          await page.locator('#vip-name').waitFor()
          await settled()
          assert.equal(await page.locator('#vip-checkout input[type=checkbox]').count(), 1)
          assert.equal(await page.locator('#vip-terms').isChecked(), false)
          assert.equal(new URL(page.url()).searchParams.get('utm_content'), code)
          await checkWidth()
          if (width < 500) {
            const pay = await page.locator('#vip-checkout .submit').boundingBox()
            assert.ok(pay.y + pay.height <= 820, 'El botón de pago debe verse completo')
          }
        }
        if (code === 'SC13') {
          await button.click()
          await page.locator('.checkout .back').click()
          await link('annual').click()
          await page.locator('#vip-name').waitFor()
          const changed = new URL(page.url()).searchParams
          assert.equal(changed.get('comprar'), 'annual')
          assert.equal(changed.get('utm_content'), code)
          assert.equal(changed.get('enfoque'), focus)
          assert.equal(await page.locator('#vip-checkout .reminder').count(), 0)
        }
      }
    }
    if (!live && sale) {
      await page.clock.setFixedTime(new Date(launch))
      await page.goto(base + '/', { waitUntil: 'domcontentloaded' })
      await page.locator('.buy').waitFor()
      assert.match(await page.locator('.hero .hint').innerText(), /Empezamos hoy/)
      assert.match(await page.locator('.buy').innerText(), /\$97/)
      await page.locator('.buy').click()
      await page.locator('#vip-name').waitFor()
      assert.match(await page.locator('.deadline').innerText(), /Empezamos hoy/)
      assert.match(await page.locator('#subscription-price').innerText(), /\$97 USD cada 3 meses/)
      assert.equal(await page.locator('#vip-checkout .submit').innerText(), 'Continuar a PayPhone · $97')
    }
    await page.goto(base + '/asesorias?comprar=semester')
    await page.locator('.selector #precios [data-plan=annual]').waitFor()
    assert.equal(await page.locator('[data-plan="semester"], #vip-checkout').count(), 0)
    assert.equal(await page.locator('[data-plan]').count(), 3)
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

// Solo en local. Todas las confirmaciones son respuestas simuladas.
async function checkWelcome(browser, base, width) {
  const page = await browser.newPage({ viewport: { width, height: 800 }, serviceWorkers: 'block' })
  const welcome = { plan: 'semester', home: '/demo-home', gym: '/demo-gym', expiresAt: Date.now() + 600000 }
  let receipt
  let account
  try {
    page.setDefaultTimeout(9000)
    await page.route('**/*', route => {
      const req = route.request()
      const url = new URL(req.url())
      if (url.pathname === '/api/payments/confirm') return route.fulfill({ json: { data: receipt } })
      if (url.pathname === '/api/coaching/mine') return route.fulfill({ json: { data: account } })
      if (url.pathname === '/api/training/plan') return route.fulfill({ json: { data: { plan: null } } })
      if (url.pathname.startsWith('/demo-')) return route.fulfill({ body: 'Video de prueba' })
      return url.origin === base && req.method() === 'GET' ? route.continue() : route.abort()
    })
    const guide = page.locator('.welcome')
    for (const plan of ['semester', 'annual', 'quarterly', 'trial', 'failed']) {
      const eligible = ['semester', 'annual'].includes(plan)
      receipt = {
        status: plan === 'failed' ? 'failed' : 'approved', trial: plan === 'trial', needsIntake: true,
        welcome: eligible ? { ...welcome, plan } : null,
      }
      await page.goto(base + '/pay-response?id=123&clientTransactionId=demo', { waitUntil: 'domcontentloaded' })
      await page.locator('.result .card:not(.card--center)').waitFor()
      assert.equal(await guide.count(), eligible ? 1 : 0)
      if (!eligible) continue
      assert.match(await guide.innerText(), plan === 'annual' ? /6 sesiones individuales/ : /reunión grupal al mes/)
      const cover = guide.locator('.cover')
      const box = await cover.boundingBox()
      assert(box.y >= 0 && box.y + box.height <= 800)
      assert.equal(await guide.locator('iframe').count(), 0)
      await guide.getByRole('button', { name: 'En gimnasio', exact: true }).click()
      assert.match(await cover.innerText(), /1:05/)
      await cover.click()
      await guide.locator('iframe[src="/demo-gym"]').waitFor()
      await guide.locator('.retry').click()
      await guide.locator('[role=alert]').waitFor()
      await guide.locator('details p').waitFor()
      await guide.locator('a').click()
      assert(await page.locator('#acceso').evaluate(el => el === document.activeElement))
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    }

    await page.addInitScript(() => {
      localStorage.setItem('access_token', 'test-only')
      localStorage.setItem('user_role', 'user')
    })
    for (const state of ['pending', 'gym', 'home_equipment', 'short', 'expired']) {
      account = {
        name: 'Demo', accessUntil: state === 'expired' ? '2000-01-01' : '2099-01-01',
        pendingIntake: state === 'pending' ? {} : null, welcome: state === 'short' ? null : welcome,
        intake: state === 'pending' ? null : { plan: 'Semestral', status: 'paid', answers: { place: state, goal: '', days: '4' } },
      }
      await page.goto(base + '/app', { waitUntil: 'domcontentloaded' })
      await page.locator('.mine .hello').waitFor()
      if (state === 'expired' || state === 'short') assert.equal(await guide.count(), 0)
      else assert.match(await guide.locator('.cover').innerText(), state === 'gym' ? /1:05/ : /0:58/)
    }
    console.log(width, 'Bienvenida privada verificada en la confirmación y Mi asesoría')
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
    if (!live) await Promise.all([360, 390, 1366].map(width => checkWelcome(browser, base, width)))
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

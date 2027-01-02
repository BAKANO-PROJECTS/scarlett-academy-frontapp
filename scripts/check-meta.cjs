// Sirve la compilación local bajo el dominio de la academia en un navegador
// aislado. No hay red externa, SDK de pago, envíos a Meta ni escrituras reales.
const assert = require('node:assert/strict')
const { chromium } = require('playwright-core')
const { resolve, sep } = require('node:path')
const site = 'https://scarlettcordova.com'
const dist = resolve('dist')
const plans = [['monthly', 37, 1], ['quarterly', 97, 3], ['semester', 177, 6], ['annual', 297, 12]]
  .map(([id, price, months]) => ({
    id, months, price, regularPrice: id === 'monthly' ? price : price + 10, available: id !== 'semester',
    bonusDays: id === 'monthly' ? 7 : 0,
  }))
async function check(browser, optOut, plan = 'annual', layout, width = 390, creative = plan === 'monthly' ? 'SC22V' : 'SC13') {
  const selected = plans.find(p => p.id === plan)
  const page = await browser.newPage({ viewport: { width, height: 844 }, serviceWorkers: 'block', reducedMotion: 'reduce',
    userAgent: 'Mozilla/5.0 (QA local) Chrome/130.0' })
  page.setDefaultTimeout(10000)
  const api = []
  const visits = []
  let checkout
  let checkoutCount = 0
  const headers = { 'access-control-allow-origin': site, 'access-control-allow-headers': 'content-type' }
  // Solo en la página local interceptada, simular una visita real para comprobar la atribución.
  await page.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { value: false }))
  if (optOut) await page.addInitScript(() => Object.defineProperty(navigator, 'globalPrivacyControl', { value: true }))
  await page.route('**/*', async route => {
    const req = route.request()
    const { pathname, origin } = new URL(req.url())
    if (origin === site && req.method() === 'GET') {
      const path = resolve(dist, pathname === '/' ? 'index.html' : pathname.slice(1))
      if (path.startsWith(dist + sep)) return route.fulfill({ path })
    }
    if (origin === 'https://cdn.payphonetodoesposible.com' && pathname.endsWith('payphone-payment-box.js')) {
      return route.fulfill({ headers, contentType: 'application/javascript', body: `
        window.PPaymentButtonBox = class {
          constructor(config) { this.config = config }
          render(target) { document.getElementById(target).dataset.method = this.config.defaultMethod }
        }
      ` })
    }
    if (req.method() === 'OPTIONS') return route.fulfill({ headers, status: 204 })
    if (pathname === '/api/coaching/plans') return route.fulfill({ headers, json: { data: {
      plans, presale: { active: true, onlyPresale: true, deadline: '2099-01-11T23:59:59-05:00' },
    } } })
    if (pathname === '/api/pixel/academy') {
      api.push(req.postDataJSON())
      return route.fulfill({ headers, status: 202 })
    }
    if (pathname === '/api/coaching/conversion') {
      visits.push(req.postDataJSON())
      return route.fulfill({ headers, json: { data: { variant: 'control', layout } } })
    }
    if (pathname === '/api/coaching/checkout') {
      checkoutCount++
      checkout = req.postDataJSON()
      return route.fulfill({ headers, json: { data: {
        environment: 'prod', amount: selected.price * 100, displayAmount: selected.price, accessMonths: selected.months,
        bonusDays: selected.bonusDays, metaCheckoutId: 'InitiateCheckout_example',
      } } })
    }
    return route.abort()
  })
  const focus = creative === 'SC20' ? 'gym' : 'gluteos'
  const anchor = !layout ? '' : creative === 'SC20' ? '#oferta' : '#plan'
  await page.goto(site + '/?plan=' + plan + '&enfoque=' + focus + '&utm_source=meta&utm_content=' + creative + anchor, { waitUntil: 'domcontentloaded' })
  const button = page.locator(anchor === '#plan' ? '.sample-offer .action' : '.hero .buy')
  if (layout) {
    const preview = page.locator('.session-preview')
    await preview.waitFor()
    assert.equal(await preview.locator('li').count(), 3)
    assert.equal(await preview.evaluate(node => node.getBoundingClientRect().top <
      node.parentElement.querySelector('.action').getBoundingClientRect().top), layout === 'sample')
    assert.match(await button.innerText(), /Reservar por \$37 USD hoy/)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert.equal(visits[0].experiment, 'monthly-offer')
  }
  await button.click()
  await page.locator('#vip-name').fill('QA Scarlett')
  await page.locator('#vip-email').fill('qa@example.invalid')
  await page.locator('#vip-city').fill('Guayaquil')
  assert.equal(await page.locator('#vip-checkout input[type=checkbox]').count(), 1)
  await page.locator('#vip-checkout .submit').click()
  assert.equal(checkout, undefined)
  assert.equal(await page.locator('#vip-terms').evaluate(input => input.validity.valueMissing), true)
  await page.locator('#vip-terms').check()
  assert.equal(checkout, undefined)
  await page.locator('#vip-checkout .submit').click()
  await page.locator('.payment h2').waitFor()
  await page.locator('.payphone-box__container[data-method="card"]').waitFor()
  assert.equal(checkoutCount, 1)
  assert.equal(checkout.acceptedRecurring, true)
  assert.equal(checkout.acceptedTerms, true)
  assert.equal(checkout.checkoutFollowUp, true)
  const queue = await page.evaluate(() => Array.from(window.fbq?.queue || [], row => Array.from(row)))
  if (optOut) {
    assert.equal(checkout.origin, undefined)
    assert.equal(checkout.measurement, false)
    assert.deepEqual(api, [])
    assert.deepEqual(visits, [])
    assert.deepEqual(queue, [])
  } else {
    assert.deepEqual(checkout.origin, { channel: 'meta', creative })
    assert.equal(checkout.visitId, visits[0].visitId)
    assert.equal(visits[1].event, 'select')
    assert.equal(visits[1].visitId, visits[0].visitId)
    assert.equal(queue[0][1], '3364564637072250')
    const events = queue.filter(e => e[0] === 'track')
    assert.deepEqual(events.map(e => e[1]), ['PageView', 'ViewContent', 'AddToCart', 'PageView', 'InitiateCheckout'])
    const idFor = action => api.find(s => s.action === action).id
    assert.equal(api.length, 3)
    assert.deepEqual(events.map(e => e[3].eventID), [
      'PageView_' + idFor('visit'), 'ViewContent_' + idFor('visit'), 'AddToCart_' + idFor('select'),
      'PageView_' + idFor('checkoutPage'), 'InitiateCheckout_example',
    ])
    assert.equal(events.at(-1)[2].value, selected.price)
    assert.deepEqual(events.at(-1)[2].content_ids, [plan])
    assert.ok(!JSON.stringify({ api, queue }).includes('qa@example.invalid'))
  }
  await page.close()
}
async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    await check(browser, false)
    await check(browser, true)
    await check(browser, false, 'monthly', undefined, 390, 'SC29')
    await check(browser, false, 'monthly')
    await check(browser, true, 'monthly')
    for (const layout of ['sample', 'offer']) {
      await check(browser, false, 'monthly', layout, 360)
      await check(browser, false, 'monthly', layout, 1366, 'SC20')
    }
    console.log('Píxel, identificadores compartidos, importes y exclusión GPC verificados sin red.')
  } finally { await browser.close() }
}
main().catch(e => { console.error(e); process.exitCode = 1 })

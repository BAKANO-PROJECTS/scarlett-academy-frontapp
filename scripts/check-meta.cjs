// Sirve la compilación local bajo el dominio de la academia en un navegador
// aislado. No hay red externa, SDK de pago, envíos a Meta ni escrituras reales.
const assert = require('node:assert/strict')
const { chromium } = require('playwright-core')
const { resolve, sep } = require('node:path')
const site = 'https://scarlettcordova.com'
const dist = resolve('dist')
const plans = [['monthly', 37, 1], ['quarterly', 97, 3], ['semester', 177, 6], ['annual', 297, 12]]
  .map(([id, price, months]) => ({
    id, months, price, regularPrice: id === 'monthly' ? price : price + 10, available: true,
    bonusDays: id === 'monthly' ? 7 : 0,
  }))
async function check(browser, optOut, plan = 'semester') {
  const selected = plans.find(p => p.id === plan)
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', reducedMotion: 'reduce',
    userAgent: 'Mozilla/5.0 (QA local) Chrome/130.0' })
  page.setDefaultTimeout(10000)
  const api = []
  let checkout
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
    if (req.method() === 'OPTIONS') return route.fulfill({ headers, status: 204 })
    if (pathname === '/api/coaching/plans') return route.fulfill({ headers, json: { data: {
      plans, presale: { active: true, onlyPresale: true, deadline: '2099-01-11T23:59:59-05:00' },
    } } })
    if (pathname === '/api/pixel/academy') {
      api.push(req.postDataJSON())
      return route.fulfill({ headers, status: 202 })
    }
    if (pathname === '/api/coaching/checkout') {
      checkout = req.postDataJSON()
      return route.fulfill({ headers, json: { data: {
        environment: 'prod', amount: selected.price * 100, displayAmount: selected.price, accessMonths: selected.months,
        bonusDays: selected.bonusDays, metaCheckoutId: 'InitiateCheckout_example',
      } } })
    }
    return route.abort()
  })
  const creative = plan === 'monthly' ? 'SC22V' : 'SC13'
  await page.goto(site + '/?plan=' + plan + '&enfoque=gluteos&utm_source=meta&utm_content=' + creative, { waitUntil: 'domcontentloaded' })
  await page.locator('.hero .buy').click()
  await page.locator('#vip-name').fill('QA Scarlett')
  await page.locator('#vip-email').fill('qa@example.invalid')
  await page.locator('#vip-city').fill('Guayaquil')
  await page.locator('#vip-terms').check()
  await page.locator('#vip-renew').check()
  await page.locator('#vip-checkout .submit').click()
  await page.locator('.payment h2').waitFor()
  const queue = await page.evaluate(() => Array.from(window.fbq?.queue || [], row => Array.from(row)))
  if (optOut) {
    assert.equal(checkout.origin, undefined)
    assert.equal(checkout.measurement, false)
    assert.deepEqual(api, [])
    assert.deepEqual(queue, [])
  } else {
    assert.deepEqual(checkout.origin, { channel: 'meta', creative })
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
    await check(browser, false, 'monthly')
    await check(browser, true, 'monthly')
    console.log('Píxel, identificadores compartidos, importes y exclusión GPC verificados sin red.')
  } finally { await browser.close() }
}
main().catch(e => { console.error(e); process.exitCode = 1 })

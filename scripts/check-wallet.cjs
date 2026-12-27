// Solo sobre la compilación local. Se bloquea toda la red externa, incluido PayPhone.
const assert = require('node:assert/strict')
const { chromium } = require('playwright-core')
const base = 'http://127.0.0.1:4284'
const wallet = '/api/academy/wallet'

async function check(browser, width) {
  const ctx = await browser.newContext({
    viewport: { width, height: 820 },
    reducedMotion: width === 360 ? 'reduce' : 'no-preference',
    serviceWorkers: 'block',
  })
  const page = await ctx.newPage()
  const errors = []
  const writes = []
  const account = { enabled: false, balance: 7, packs: [], pending: [] }
  const pack = { id: 'ejemplo', cents: 1199, credits: 11 }
  const payment = { ...pack, id: 'pendiente', url: 'https://payphone.app/ejemplo' }
  let unavailable = false
  let approved = false
  try {
    page.setDefaultTimeout(10000)
    page.on('pageerror', e => errors.push(e.message))
    await page.addInitScript(() => {
      localStorage.setItem('access_token', 'test-only')
      localStorage.setItem('user_role', 'user')
      localStorage.setItem('user_name', 'Ana')
    })
    await ctx.route('**/*', route => {
      const req = route.request()
      const url = new URL(req.url())
      const method = req.method()
      if (!url.pathname.startsWith(wallet)) {
        if (url.origin === base && method === 'GET') return route.continue()
        return route.abort()
      }
      const headers = {
        'access-control-allow-origin': base,
        'access-control-allow-methods': 'GET, POST',
        'access-control-allow-headers': 'authorization, content-type',
      }
      const reply = (json, status = 200) => route.fulfill({ json, headers, status })
      if (method === 'OPTIONS') return route.fulfill({ status: 204, headers })
      if (req.headers().authorization !== 'Bearer test-only') return reply({}, 401)
      if (unavailable) return reply({}, 503)
      if (method === 'GET' && url.pathname === wallet) return reply(account)
      if (method !== 'POST') return reply({}, 405)
      writes.push([url.pathname, req.postDataJSON()])
      if (url.pathname === wallet + '/payphone') {
        account.pending = [payment]
        return reply(payment)
      }
      if (url.pathname === wallet + '/payphone/pendiente/check') {
        if (approved) {
          account.pending = []
          account.balance = 18
        }
        return reply({ approved, balance: account.balance })
      }
      return reply({}, 404)
    })
    const button = name => page.getByRole('button', { name, exact: true })
    const click = name => button(name).click()
    const visible = text => page.getByText(text, { exact: true }).waitFor()
    const layout = async name => {
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      if (process.env.QA_SHOTS) await page.screenshot({
        path: process.env.QA_SHOTS + '/' + name + '-' + width + '.png', animations: 'disabled',
      })
    }
    await page.goto(base + '/app/recargas', { waitUntil: 'domcontentloaded' })
    await visible('Las recargas de créditos aún no están disponibles.')
    const topUpLink = page.locator('#academy-sidebar a[href="/app/recargas"]')
    assert.equal(await topUpLink.count(), 0)
    account.enabled = true
    unavailable = true
    await page.reload()
    await visible('No pudimos consultar tu saldo. Vuelve a intentarlo.')
    unavailable = false
    await click('Reintentar')
    await visible('Por ahora no hay paquetes de créditos disponibles.')
    account.packs.push(pack)
    await page.reload()
    await visible('7 créditos')
    await topUpLink.waitFor({ state: 'attached' })
    await layout('packs')
    await click('Elegir 11 créditos')
    const link = page.getByRole('link', { name: /Pagar con PayPhone/ })
    const qr = page.getByRole('img', { name: /Código QR/ })
    assert.equal(await link.getAttribute('href'), payment.url)
    assert.equal(await link.getAttribute('rel'), 'noopener noreferrer')
    assert.match(await qr.getAttribute('src'), /^data:image\/png;base64,/)
    assert.equal(await page.locator('.top-up iframe').count(), 0)
    await layout('qr')
    await page.reload()
    await visible('Recargas pendientes')
    await click('Revisar recarga 1')
    await qr.waitFor()
    await click('Consultar estado')
    await page.getByText(/PayPhone aún no confirma/).waitFor()
    await visible('7 créditos')
    approved = true
    await click('Consultar estado')
    await visible('18 créditos')
    assert.equal(await button('Revisar recarga 1').count(), 0)
    assert.deepEqual(writes, [
      [wallet + '/payphone', { packId: pack.id }],
      [wallet + '/payphone/pendiente/check', {}],
      [wallet + '/payphone/pendiente/check', {}],
    ])
    account.pending = [{ ...payment, url: 'https://payphone.app.example.org/oculto' }]
    await page.reload()
    await click('Revisar recarga 1')
    await page.getByText(/El enlace de pago no está disponible/).waitFor()
    assert.equal(await link.count(), 0)
    assert.equal(await qr.count(), 0)
    assert.deepEqual(errors, [])
    console.log(width, 'Recargas verificadas sin pagos reales')
  } finally {
    await ctx.unrouteAll({ behavior: 'ignoreErrors' })
    await ctx.close()
  }
}

async function main() {
  let server, browser
  try {
    server = await (await import('vite')).preview({
      preview: { host: '127.0.0.1', port: 4284, strictPort: true },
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

import { chromium } from 'playwright-core'

const base = 'http://localhost:5173'
const pages = [
  ['/', 'home'],
  ['/productos', 'productos'],
  ['/productos/tote-nube', 'detalle'],
  ['/encargos', 'encargos'],
  ['/sobre-mi', 'sobre-mi'],
  ['/contacto', 'contacto'],
]

const browser = await chromium.launch({ channel: 'msedge', headless: true })
const page = await browser.newPage({ viewport: { width: 1120, height: 708 } })

const errors = []
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(msg.text())
})
page.on('pageerror', (err) => errors.push(String(err)))
page.on('response', (r) => {
  if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`)
})

for (const [path, name] of pages) {
  await page.goto(base + path, { waitUntil: 'networkidle' })
  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = 'auto'
    const h = document.body.scrollHeight
    for (let y = 0; y < h; y += 300) {
      window.scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 70))
    }
    window.scrollTo(0, 0)
    await new Promise((r) => setTimeout(r, 300))
  })
  await page.waitForTimeout(700)
  await page.screenshot({ path: `shots/${name}.png`, fullPage: true })
}

// carrito: anadir + abrir cajon
await page.goto(base + '/productos', { waitUntil: 'networkidle' })
await page.locator('.card__add').first().click()
await page.waitForTimeout(800)
await page.screenshot({ path: 'shots/cajon.png' })

// menu overlay
await page.goto(base + '/', { waitUntil: 'networkidle' })
await page.click('.burger')
await page.waitForTimeout(900)
await page.screenshot({ path: 'shots/menu.png' })

console.log(errors.length ? `PROBLEMAS:\n${errors.join('\n')}` : 'Sin errores de consola ni 404')
await browser.close()

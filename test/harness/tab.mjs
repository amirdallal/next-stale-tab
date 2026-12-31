// One open tab: everything it logs from birth, and what it looks like at the end.
export const TYPED = 'Lamp oil is low, order more'

export async function openTab(browser, { url, draft = null, before = null }) {
  const context = await browser.newContext()
  if (before) await context.addInitScript(before)
  const page = await context.newPage()
  const log = { console: [], uncaught: [], requests: [], traffic: [], documents: 0, arrived: 0, pending: new Set() }
  const tab = { context, page, draft, log, acted: 0 }

  page.on('console', (message) => {
    if (message.type() === 'error' || message.type() === 'warning')
      log.console.push(message.text().slice(0, 600))
  })
  page.on('pageerror', (error) =>
    log.uncaught.push({
      name: error.name,
      message: error.message.slice(0, 600),
      frame: error.stack?.split('\n').find((line) => /^\s*at |@http/.test(line))?.trim() ?? null,
    }),
  )
  const describe = (request) => ({
    kind: request.headers()['next-action'] ? 'action' : request.headers().rsc ? 'rsc' : request.resourceType(),
    method: request.method(),
    path: request.url().replace(/^http:\/\/127\.0\.0\.1:\d+/, ''),
  })
  page.on('request', (request) => {
    log.pending.add(request)
    if (request.isNavigationRequest() && request.frame() === page.mainFrame()) log.documents++
  })
  page.on('domcontentloaded', () => log.arrived++)
  page.on('response', (response) => {
    const entry = { ...describe(response.request()), status: response.status() }
    log.traffic.push(`${entry.status} ${entry.kind} ${entry.path}`.slice(0, 160))
    if (entry.status >= 400) log.requests.push(entry)
  })
  page.on('requestfinished', (request) => log.pending.delete(request))
  page.on('requestfailed', (request) => {
    log.pending.delete(request)
    log.requests.push({ ...describe(request), status: request.failure()?.errorText ?? 'failed' })
  })

  await page.goto(url, { waitUntil: 'networkidle' })
  if (draft) {
    await page.locator(draft).click()
    await page.keyboard.type(TYPED)
  }
  tab.settled = Date.now()
  return tab
}

/** Forget what happened while opening, so the record is only about what follows. */
export function startWatching(tab) {
  const { log } = tab
  Object.assign(log, { console: [], uncaught: [], requests: [], traffic: [], documents: 0, arrived: 0 })
  tab.acted = Date.now()
}

export async function look(tab) {
  const { page, log, draft } = tab
  const seen = await page
    .evaluate(() => ({
      path: window.location.pathname,
      text: document.body.innerText.replace(/\s+/g, ' ').slice(0, 500),
      clientRelease: document.querySelector('#client-release')?.getAttribute('data-release') ?? null,
      serverRelease: document.querySelector('#server-release')?.getAttribute('data-release') ?? null,
      errorScreen:
        document.querySelector('#error-screen') !== null || document.querySelector('main') === null,
      message: document.querySelector('[data-stale-tab]')?.getAttribute('data-stale-tab') ?? null,
      stamp: Object.entries({ ...window.sessionStorage }).filter(([key]) => key.includes('stale')),
    }))
    .catch((error) => ({ unreadable: String(error).slice(0, 200) }))
  // A field that is gone is known at once; one that is there gets time to answer on a slow machine.
  const there = draft ? (await page.locator(draft).count().catch(() => 0)) > 0 : false
  const typed = there ? await page.locator(draft).inputValue({ timeout: 10_000 }).catch(() => null) : null
  return {
    ...seen,
    documents: log.documents,
    draft: draft ? { where: draft, atEnd: typed, kept: typed === TYPED && log.documents === 0 } : null,
    pending: log.pending.size,
    console: log.console,
    uncaught: log.uncaught,
    requests: log.requests,
    traffic: log.traffic.slice(0, 40),
  }
}

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

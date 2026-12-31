// What this browser says about a document, on a page with no framework. The library decides by these signals, so a browser
// that answers something else has to turn a run red.
import http from 'node:http'

const PORT = 4358
// `touched` is what the page itself was told at birth. Playwright's `evaluate` counts as a touch, so asking later changes it.
const PAGE = `<!doctype html><script src="/there.js"></script><script src="/gone.js"></script><input id="field"><a id="next" href="/two">two</a><script>
window.touched = navigator.userActivation?.hasBeenActive ?? null
</script>`

function serve() {
  const server = http.createServer(({ url }, response) => {
    if (url === '/gone.js') return void response.writeHead(404).end()
    const script = url === '/there.js'
    response.writeHead(200, { 'content-type': script ? 'text/javascript' : 'text/html' }).end(script ? 'window.ran = true' : PAGE)
  })
  return new Promise((resolve, reject) => server.once('error', reject).listen(PORT, '127.0.0.1', () => resolve(server)))
}

const said = (page) =>
  page.evaluate(() => ({
    type: performance.getEntriesByType('navigation')[0]?.type ?? null,
    young: performance.now() < 60_000,
    typed: performance.eventCounts ? ['keydown', 'beforeinput', 'input'].map((type) => performance.eventCounts.get(type)) : null,
    touched: window.touched,
    atKey: window.atKey ?? null,
    scripts: Object.fromEntries(performance.getEntriesByType('resource').filter((entry) => entry.initiatorType === 'script').map((entry) => [new URL(entry.name).pathname, entry.responseStatus ?? null]).sort()),
  }))
// The count may come with the next frame, and a busy machine draws late.
const counted = (page) => page.waitForFunction(() => performance.eventCounts.get('input') > 0, null, { timeout: 10_000 })
const reload = (page) => Promise.all([page.waitForEvent('load'), page.evaluate(() => void window.location.reload())])

const STEPS = [
  ['a page opened by its address', { type: 'navigate', young: true, typed: [0, 0, 0] }, async () => {}],
  // WebKit does not say how a script's request ended.
  ['the script that is there and the one that is not', { scripts: { '/gone.js': 404, '/there.js': 200 } }, async () => {}, { webkit: { scripts: { '/gone.js': null, '/there.js': null } } }],
  ['after a click', { type: 'navigate', typed: [0, 0, 0] }, (page) => page.click('#field')],
  ['after a key nobody listens to', { type: 'navigate', typed: [1, 1, 1] }, async (page) => (await page.focus('#field'), await page.keyboard.type('a'), await counted(page))],
  // A key counts with the next frame in WebKit: a limit in the README. Firefox is not asked, no answer was known beforehand.
  ['at the key itself', { atKey: 1 }, async (page) => {
    await page.evaluate(() => addEventListener('keydown', () => (window.atKey = performance.eventCounts.get('keydown'))))
    await page.focus('#field')
    await page.keyboard.type('a')
  }, { webkit: { atKey: 0 }, firefox: null }],
  ['after location.reload()', { type: 'reload', young: true, typed: [0, 0, 0] }, reload],
  ['after a key, then location.reload()', { type: 'reload', young: true, typed: [0, 0, 0] }, async (page) => (await page.click('#field'), await page.keyboard.type('a'), await reload(page))],
  ['after a reload, then a link', { type: 'navigate', young: true, typed: [0, 0, 0] }, async (page) => (await reload(page), await Promise.all([page.waitForURL('**/two'), page.click('#next')]))],
]

export async function signalRuns(browser) {
  const server = await serve()
  const name = browser.browserType().name()
  try {
    return await Promise.all(
      STEPS.filter(([, , , except]) => except?.[name] !== null).map(async ([what, everywhere, act, except = {}]) => {
        const expected = except[name] ?? everywhere
        const page = await browser.newPage()
        await page.goto(`http://127.0.0.1:${PORT}/`)
        const got = await act(page).then(() => said(page), (error) => ({ error: String(error).slice(0, 200) }))
        await page.close()
        const same = (key) => JSON.stringify(got[key]) === JSON.stringify(expected[key])
        return { what: except[name] ? `${what} (${name})` : what, expected, got, ok: Object.keys(expected).every(same) }
      }),
    )
  } finally {
    server.closeAllConnections()
    await new Promise((resolve) => server.close(resolve))
  }
}

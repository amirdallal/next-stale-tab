// One deploy: open every tab on build 1, swap the server for the new build, act in each tab, look, follow a link.
import { startServer } from '../harness/server.mjs'
import { siteDir } from '../harness/setups.mjs'
import { TYPED, look, openTab, sleep, startWatching } from '../harness/tab.mjs'
import { until, whenAlive, whenArrived } from '../harness/wait.mjs'

const WATCH_MS = 6000
const DECISIONS = 'test:decisions'

// Keeps every decision the library announces across the reload, with every place that held the typed text at that very
// moment: any field, any editor, inside open web components too. It is read here, not with the library's own watcher.
export const LISTEN = `window.addEventListener('stale-tab', (event) => {
  const all = JSON.parse(sessionStorage.getItem('${DECISIONS}') ?? '[]')
  const typedIn = []
  const look = (root) => {
    for (const node of root.querySelectorAll('*')) {
      const text = 'value' in node ? node.value : node.isContentEditable ? node.textContent : ''
      if (typeof text === 'string' && text.includes(${JSON.stringify(TYPED)})) typedIn.push(node.id || node.localName)
      if (node.shadowRoot) look(node.shadowRoot)
    }
  }
  look(document)
  sessionStorage.setItem('${DECISIONS}', JSON.stringify([...all, { ...event.detail, typedIn }]))
})`
export const decisionsOf = (page) =>
  page.evaluate((key) => JSON.parse(sessionStorage.getItem(key) ?? '[]'), DECISIONS).catch(() => [])

const textOf = (page, selector) => page.locator(selector).first().textContent({ timeout: 1000 }).catch(() => null)

async function followLink(tab) {
  const before = tab.log.documents
  const clicked = await tab.page.click('#to-shelves', { timeout: 5000 }).then(() => true, () => false)
  await until(() => tab.log.documents > before, 5000)
  await tab.page.waitForSelector('#arrived', { timeout: 5000 }).catch(() => {})
  const release = await tab.page.locator('#client-release').getAttribute('data-release', { timeout: 5000 }).catch(() => null)
  return { clicked, fullLoad: tab.log.documents === before + 1, path: new URL(tab.page.url()).pathname, release }
}

async function act(tab, test) {
  const { page, log } = tab
  if (test.beforeType) {
    await page.click(test.beforeType)
    await page.keyboard.type('lantern')
  }
  if (test.before) await page.click(test.before)
  startWatching(tab)
  const clicked = await page.click(test.click, { timeout: 10_000 }).then(() => true, () => false)
  const worked = async () => (await textOf(page, test.shows))?.startsWith(test.works) ?? false
  const message = () => page.locator('[data-stale-tab]').count().catch(() => 0)
  // An action can do its job and the old page still fail to draw the answer, so a click that worked does not end the watch.
  await until(async () => log.documents > 0 || (await message()) > 0, WATCH_MS)
  if (log.documents > 0) {
    await whenArrived(tab)
    await whenAlive(page, test.click)
  }
  await sleep(1500)

  let seen = await look(tab)
  for (let i = 0; i < 20 && seen.unreadable; i++, await sleep(250)) seen = await look(tab)
  const record = { clicked, worked: await worked(), decisions: await decisionsOf(page), seen }
  if (seen.message) record.link = await followLink(tab)
  else if (log.documents > 0) {
    // The person clicks again after the reload: now it has to work, on the new code.
    await page.click(test.click, { timeout: 10_000 }).catch(() => {})
    record.again = await until(worked, 5000)
    record.freshText = !test.fresh || ((await textOf(page, test.shows)) ?? '').includes(test.fresh)
  }
  if (!seen.message) record.documentsAtEnd = log.documents
  return record
}

export async function oneDeploy({ browser, kind, setup, config, port, cases, release }) {
  const place = (name) => ({ setup, config, release: name, port, dir: siteDir(kind, setup, config, name) })
  let server = await startServer(place('1'))
  const tabs = []
  try {
    const open = (test) => openTab(browser, { url: `http://127.0.0.1:${port}${test.path}`, draft: test.draft, before: LISTEN })
    for (let i = 0; i < cases.length; i += 6) tabs.push(...(await Promise.all(cases.slice(i, i + 6).map(open))))
    await sleep(500)
    await server.stop()
    server = await startServer(place(release))
    return await Promise.all(tabs.map(async (tab, i) => ({ case: cases[i].id, ...(await act(tab, cases[i])) })))
  } finally {
    await Promise.all(tabs.map((tab) => tab.context.close().catch(() => {})))
    await server.stop()
  }
}

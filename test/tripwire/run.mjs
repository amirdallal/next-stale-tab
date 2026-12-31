// node run.mjs [output folder] : opens tabs on build 1, swaps in a release that changes one file, clicks, looks, clicks again.
import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { readLibrary } from '../harness/library.mjs'
import { startServer } from '../harness/server.mjs'
import { RUN_ROOT, SETUPS, TEST, TRIPWIRE_CONFIGS, VERSIONS, siteDir } from '../harness/setups.mjs'
import { look, openTab, sleep, startWatching } from '../harness/tab.mjs'
import { until, whenAlive } from '../harness/wait.mjs'
import { LISTEN, decisionsOf } from '../matrix/deploy.mjs'
import { CELLS, RELEASES, verdict } from './cells.mjs'

const out = process.argv[2] ?? 'library'
const REPEATS = 3
const { chromium } = createRequire(path.join(RUN_ROOT, 'tools', 'package.json'))('playwright-core')
const browser = await chromium.launch()

const textOf = (tab, cell) => tab.page.locator(cell.shows).first().textContent({ timeout: 1000 }).catch(() => null)
async function press(tab, cell, release, settled) {
  const clicked = await tab.page.click(cell.click, { timeout: 10_000 }).then(() => true, () => false)
  await settled()
  const text = await textOf(tab, cell)
  const expected = cell.fresh[release]
  return { clicked, text, worked: Boolean(text?.startsWith(cell.works)), fresh: !expected || Boolean(text?.includes(expected)) }
}

async function readTab(tab) {
  let seen = await look(tab)
  for (let i = 0; i < 20 && seen.unreadable; i++) {
    await sleep(250)
    seen = await look(tab)
  }
  return { seen, entries: await decisionsOf(tab.page) }
}

async function oneTab(tab, cell, release) {
  startWatching(tab)
  const works = async () => (await textOf(tab, cell))?.startsWith(cell.works)
  const first = await press(tab, cell, release, async () => {
    // Nothing is called missed before 6 seconds have passed. A page load gets time to come alive, then 1.5 s more,
    // so a second one would be counted.
    await until(async () => tab.log.documents > 0 || (await works()), 6000)
    if (tab.log.documents > 0) await whenAlive(tab.page, cell.click)
    await sleep(1500)
  })
  const { seen } = await readTab(tab)
  const second = await press(tab, cell, release, () => until(works, 5000))
  const { entries } = await readTab(tab)
  const run = {
    cell: cell.id,
    first: { ...first, errorScreen: seen.errorScreen ?? null, path: seen.path ?? null, unreadable: seen.unreadable ?? null },
    documents: tab.log.documents,
    matched: entries.map(({ kind, rule, outcome }) => ({ kind, rule, outcome })),
    checks: entries.filter((entry) => entry.check).map((entry) => entry.check),
    second,
    console: tab.log.console,
    uncaught: tab.log.uncaught,
    requests: tab.log.requests,
  }
  return { ...run, verdict: verdict(run) }
}

async function oneRelease({ setup, config, port, release }) {
  const place = (name) => ({ setup, config, release: name, port, dir: siteDir('library', setup, config, name) })
  let server = await startServer(place('1'))
  const tabs = []
  try {
    const open = (cell) => openTab(browser, { url: `http://127.0.0.1:${port}${cell.path}`, before: LISTEN })
    tabs.push(...(await Promise.all(CELLS.map(open))))
    await sleep(500)
    await server.stop()
    server = await startServer(place(release))
    return await Promise.all(tabs.map((tab, i) => oneTab(tab, CELLS[i], release)))
  } finally {
    await Promise.all(tabs.map((tab) => tab.context.close().catch(() => {})))
    await server.stop()
  }
}

// The four setups run side by side, each on its own port; one browser serves them all.
const results = await Promise.all(
  SETUPS.map(async (setup) => {
    const runs = []
    for (const config of TRIPWIRE_CONFIGS)
      for (let run = 1; run <= REPEATS; run++)
        for (const release of RELEASES)
          for (const record of await oneRelease({ setup, config, port: setup.ports[0], release }))
            runs.push({ config, release, run, ...record })
    const tally = {}
    for (const { verdict: word } of runs) tally[word] = (tally[word] ?? 0) + 1
    console.log(setup.id, JSON.stringify(tally))
    return { setup, runs }
  }),
)
const folder = path.join(TEST, 'tripwire', 'runs', out)
mkdirSync(folder, { recursive: true })
for (const setup of SETUPS) {
  const head = { setup: setup.id, next: VERSIONS[setup.major], bundler: setup.bundler, node: process.version }
  const { runs } = results.find((result) => result.setup === setup)
  const body = { ...head, browser: `chromium ${browser.version()}`, date: new Date().toISOString(), library: readLibrary(), runs }
  writeFileSync(path.join(folder, `${setup.id}.json`), `${JSON.stringify(body, null, 1)}\n`)
}
await browser.close()

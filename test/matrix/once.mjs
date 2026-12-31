// `once`: build 2 is broken for a page that loads its lazy file by itself on every load. One reload, the message, stop.
import { withoutChunk } from '../harness/missing-chunk.mjs'
import { startServer } from '../harness/server.mjs'
import { siteDir } from '../harness/setups.mjs'
import { look, openTab, sleep, startWatching } from '../harness/tab.mjs'
import { twoBuilds } from '../harness/two-builds.mjs'
import { until, whenAlive } from '../harness/wait.mjs'
import { LISTEN, decisionsOf } from './deploy.mjs'

// Two guards stand between a tab and a loop: the stamp in sessionStorage, and what the browser says about how this page was
// loaded. `no-stamp` is an app that clears its storage on every load. `control` takes both away.
const NO_STAMP = "sessionStorage.removeItem('next-stale-tab:reloaded-at')"
const NO_RELOAD_TYPE = `{
  const real = performance.getEntriesByType.bind(performance)
  performance.getEntriesByType = (type) => (type === 'navigation' ? [{ type: 'navigate' }] : real(type))
}`
export const MODES = { guard: LISTEN, 'no-stamp': `${LISTEN};${NO_STAMP}`, control: `${LISTEN};${NO_STAMP};${NO_RELOAD_TYPE}` }
export const ONCE = [
  { id: 'once', path: '/auto', chunk: 'Fine table B' },
  { id: 'once+error-screen', path: '/auto-screen', chunk: 'layout B with barcode' },
]

export async function onceRuns({ browser, setup, config, port }) {
  const all = await wrongAnswer({ browser, setup, config })
  for (const test of ONCE) {
    const place = (release) => ({ setup, config, release, port, dir: siteDir('library', setup, config, release) })
    let server = await startServer(place('1'))
    const url = `http://127.0.0.1:${port}${test.path}`
    const tabs = []
    try {
      for (const [mode, before] of Object.entries(MODES)) tabs.push({ mode, tab: await openTab(browser, { url, before }) })
      await server.stop()
      await withoutChunk(place('2').dir, test.chunk, async () => {
        server = await startServer(place('2'))
        const act = async ({ mode, tab }) => {
          startWatching(tab)
          await tab.page.click('#arm')
          await until(() => tab.log.documents >= 2, 8000)
          const seen = await look(tab)
          all.push({ case: test.id, mode, reloads: tab.log.documents, message: seen.message ?? null, decisions: await decisionsOf(tab.page), seen })
        }
        await Promise.all(tabs.map(act))
        await server.stop()
      })
    } finally {
      await Promise.all(tabs.map(({ tab }) => tab.context.close().catch(() => {})))
      await server.stop()
    }
  }
  return all
}

// The second signal when it is wrong. No build is gone, so no reload can help: one is made, then the message, and stop.
async function wrongAnswer({ browser, setup, config }) {
  const [main, other, front] = setup.ports
  const place = (release, port) => ({ setup, config, release, port, dir: siteDir('library', setup, config, release) })
  const servers = [await startServer(place('1', main)), await startServer(place('server-action', other))]
  const close = await twoBuilds({ port: front, main, other })
  const one = async ([mode, before]) => {
    const tab = await openTab(browser, { url: `http://127.0.0.1:${front}/stamps`, before })
    startWatching(tab)
    const reloadsAfter = []
    for (let click = 1; click <= 5 && !(await tab.page.locator('[data-stale-tab]').count()); click++) {
      await whenAlive(tab.page, '#stamp-card')
      await tab.page.click('#stamp-card', { timeout: 2000 }).catch(() => {})
      await sleep(2000)
      reloadsAfter.push(tab.log.documents)
    }
    const seen = await look(tab)
    const decisions = await decisionsOf(tab.page)
    await tab.context.close()
    return { case: 'once+two-builds', mode, reloads: tab.log.documents, reloadsAfter, message: seen.message ?? null, decisions, seen }
  }
  try {
    return await Promise.all(Object.entries(MODES).map(one))
  } finally {
    await close()
    for (const server of servers) await server.stop()
  }
}

/**
 * With either guard: one reload, the message, stop. With none, a wrong answer from the server reloads on every click, and
 * a missing chunk is taken for an ordinary error after the reload (every file is there), so the person gets no message.
 */
export function onceHolds(run) {
  const reloadings = run.decisions.filter(({ outcome }) => outcome === 'reloading').length
  if (run.mode !== 'control') return run.reloads === 1 && reloadings === 1 && run.message === 'stopped' && run.decisions.at(-1)?.outcome === 'stopped'
  if (run.case === 'once+two-builds') return run.reloads === 5 && reloadings === 5 && run.message === null
  return run.reloads === 1 && run.message === null && run.decisions.at(-1)?.outcome === 'ordinary'
}

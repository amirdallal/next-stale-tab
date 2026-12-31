// The ordinary errors. No deploy happens: the tab and the server are both on build 1, so any reload is a false one.
import { withoutChunk } from './missing-chunk.mjs'
import { startServer } from './server.mjs'
import { look, openTab, sleep, startWatching } from './tab.mjs'

export const FAULTS = {
  O1: 'a component throws while rendering',
  O2: 'a rejected fetch nobody catches',
  O3: 'an existing Server Action throws',
  O4a: 'offline: a first import()',
  O4b: 'offline: a Server Action',
  O5a: 'app code throws "e[o] is not a function"',
  O5b: 'app code throws "Cannot read properties of undefined (reading \'call\')"',
  O6: 'a third-party script fails to load',
  O7: 'a navigation is aborted by a second one',
  O8a: 'a browser import() of a file in no build',
  O8b: 'a lazy chunk missing on the server of the same build',
  O9: 'a chunk request dropped while the browser says it is online',
  O10: 'an app error that quotes "module factory is not available"',
  O11: 'an app error that is Next.js\'s whole "module factory is not available" sentence',
  O12: 'an app error with the name `UnrecognizedActionError` and words of its own',
}
/** Read like a stale build, so the file check has to be what clears them. */
export const LOOK_ALIKES = ['O8b', 'O9', 'O11']
const OFFLINE = ['O4a', 'O4b']

export function faultRuns({ browser, setup, config, port, dir, repeats, before }) {
  // The chunk is gone from the server for the whole run; only O8b is about that. O9 is cut before it is sent.
  return withoutChunk(dir, 'Fine table A', async (chunk) => {
    const server = await startServer({ setup, config, release: '1', port, dir })
    const one = async (id, run) => {
      const tab = await openTab(browser, { url: `http://127.0.0.1:${port}/faults`, before })
      if (OFFLINE.includes(id)) await tab.context.setOffline(true)
      if (id === 'O9') await tab.page.route(`**/${chunk}*`, (route) => route.abort('connectionreset'))
      startWatching(tab)
      const clicked = await tab.page.click(`#${id}`, { timeout: 5000 }).then(() => true, () => false)
      await sleep(5000)
      const seen = await look(tab)
      const decisions = await tab.page.evaluate(() => JSON.parse(sessionStorage.getItem('test:decisions') ?? '[]'))
      await tab.context.close()
      return { id, config, run, clicked, decisions, reloads: tab.log.documents, message: seen.message ?? false, seen }
    }
    try {
      const all = []
      for (let run = 1; run <= repeats; run++) all.push(...(await Promise.all(Object.keys(FAULTS).map((id) => one(id, run)))))
      return all
    } finally {
      await server.stop()
    }
  })
}

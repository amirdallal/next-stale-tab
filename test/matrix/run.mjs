// node run.mjs <stock|library|once|ordinary|text|signals> [chromium|webkit|firefox] [repeats] [part of a setup id] [output folder]
// One suite in one browser. The setups run side by side, each on its own ports. Writes raw records, then judges them.
import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { faultRuns } from '../harness/faults.mjs'
import { distDigest, readLibrary } from '../harness/library.mjs'
import { CONFIGS, RUN_ROOT, SETUPS, TEST, VERSIONS, siteDir } from '../harness/setups.mjs'
import { CASES } from './cases.mjs'
import { LISTEN, oneDeploy } from './deploy.mjs'
import { isRight, libraryDid, stockDid } from './judge.mjs'
import { onceRuns } from './once.mjs'
import { signalRuns } from './signals.mjs'
import { textRuns } from './text.mjs'

const [suite, name = 'chromium', repeats = '1', only = '', out = 'runs'] = process.argv.slice(2)
const playwright = createRequire(path.join(RUN_ROOT, 'tools', 'package.json'))('playwright-core')
const browser = await playwright[name].launch()
const times = [...Array(Number(repeats)).keys()].map((i) => i + 1)
let bad = 0
// The `text` suite reads dist/ itself, so it has to be the code that was packed.
const library = readLibrary()
if (library.dist !== distDigest()) throw new Error('dist/ is not the code that was packed: run harness/install.mjs again')

async function deploys(setup, config) {
  const all = []
  for (const run of times)
    for (const release of [...new Set(CASES.map((test) => test.release))]) {
      const cases = CASES.filter((test) => test.release === release && test.kinds.includes(suite))
      for (const record of await oneDeploy({ browser, kind: suite, setup, config, port: setup.ports[0], cases, release })) {
        const test = CASES.find(({ id }) => id === record.case)
        const did = suite === 'stock' ? stockDid(record) : libraryDid(record, test)
        all.push({ config, run, did, ok: isRight(suite, { config, ...record }, setup.id), ...record })
      }
    }
  return all
}
async function ordinary(setup, config) {
  const dir = siteDir('library', setup, config, '1')
  const all = await faultRuns({ browser, setup, config, port: setup.ports[1], dir, repeats: times.length, before: LISTEN })
  return all.map((run) => ({ ...run, case: run.id, ok: isRight(suite, run) }))
}
async function once(setup, config) {
  const all = []
  for (const run of times) for (const record of await onceRuns({ browser, setup, config, port: setup.ports[0] })) all.push({ config, run, ok: isRight(suite, record), ...record })
  return all
}

function save(file, head, runs) {
  const folder = path.join(TEST, 'matrix', out)
  mkdirSync(folder, { recursive: true })
  const body = { suite, browser: `${name} ${browser.version()}`, date: new Date().toISOString(), node: process.version, os: process.platform, library, ...head, runs }
  writeFileSync(path.join(folder, file), `${JSON.stringify(body, null, 1)}\n`)
  const wrong = runs.filter((run) => !run.ok)
  bad += wrong.length
  console.log(file, `${runs.length - wrong.length} of ${runs.length} ok`, wrong.map((run) => `${run.config ?? ''} ${run.case ?? run.what} ${run.mode ?? ''} ${run.did ?? ''}`).join('; '))
}

const work = { stock: deploys, library: deploys, once, ordinary }[suite]
const alone = { text: textRuns, signals: signalRuns }[suite]
if (alone) save(`${suite}.${name}.json`, {}, await alone(browser))
else
  await Promise.all(
    SETUPS.filter((setup) => setup.id.includes(only)).map(async (setup) => {
      const runs = []
      for (const config of CONFIGS) runs.push(...(await work(setup, config)))
      save(`${suite}.${setup.id}.${name}.json`, { setup: setup.id, next: VERSIONS[setup.major], bundler: setup.bundler }, runs)
    }),
  )
await browser.close()
process.exit(bad > 0 ? 1 : 0)

// node all.mjs [part of a setup id] [output folder] [browser:repeats,browser] : the whole matrix from nothing, one step
// after another. It goes on after a red suite, so every raw record is written, and exits 1 at the end if any was red.
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { SETUPS, TEST } from '../harness/setups.mjs'

const [only = '', out = 'runs', browsers = 'chromium'] = process.argv.slice(2)
// Records of two libraries never lie side by side.
const folder = path.join(TEST, 'matrix', out)
if (existsSync(folder) && readdirSync(folder).length > 0) throw new Error(`${folder} is not empty: old records would be mixed with new ones`)
// Far above the longest step, so a step that hangs ends red instead of eating the job's hour.
const STEP_MS = 20 * 60 * 1000
let red = 0
function step(script, ...args) {
  console.log(`\n> ${script} ${args.join(' ')}`)
  const ok = spawnSync(process.execPath, [path.join(TEST, script), ...args], { stdio: 'inherit', timeout: STEP_MS, killSignal: 'SIGKILL' }).status === 0
  if (!ok) {
    red++
    console.log(`RED: ${script} ${args.join(' ')}`)
  }
  return ok
}

for (const kind of ['library', 'stock'])
  if (!step('harness/build.mjs', kind, '1,2,server-action', 'plain,pinned', only)) process.exit(1)
for (const [browser, repeats = '1'] of browsers.split(',').map((entry) => entry.split(':')))
  // `signals` and `text` have no setup. Where the setups run as separate jobs, only the first job runs them, or their files
  // would overwrite each other.
  for (const suite of [...(SETUPS[0].id.includes(only) ? ['signals', 'text'] : []), 'library', 'once', 'ordinary', ...(browser === 'chromium' ? ['stock'] : [])])
    step('matrix/run.mjs', suite, browser, repeats, only, out)
process.exit(red ? 1 : 0)

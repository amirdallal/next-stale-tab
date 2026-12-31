// The stored records are about the code in this tree, all of them, and none is missing.
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { distDigest } from '../harness/library.mjs'
import { SETUPS, TEST } from '../harness/setups.mjs'
import { MATRIX, bodies } from '../matrix/read.mjs'

const BROWSERS = { runs: ['chromium', 'webkit'], 'runs-ci': ['chromium', 'firefox', 'webkit'] }
const filesFor = (browsers) =>
  browsers.flatMap((browser) => [
    ...['text', 'signals'].map((suite) => `${suite}.${browser}.json`),
    ...['library', 'once', 'ordinary', ...(browser === 'chromium' ? ['stock'] : [])].flatMap((suite) => SETUPS.map(({ id }) => `${suite}.${id}.${browser}.json`)),
  ])
const tripwire = SETUPS.map(({ id }) => path.join(TEST, 'tripwire', 'runs', 'library', `${id}.json`)).map((file) => ({ file, ...JSON.parse(readFileSync(file, 'utf8')) }))

test('records: every run used the compiled code of this tree, from a commit without edits', () => {
  for (const { folder, file, library } of [...bodies, ...tripwire]) {
    assert.equal(library?.dist, distDigest(), `${folder ?? ''} ${file} was made with other code`)
    assert.equal(library.edited, false, `${folder ?? ''} ${file} was made with edited files`)
  }
})
test('records: each folder is whole, and holds one library', () => {
  for (const [folder, browsers] of Object.entries(BROWSERS)) {
    // On a pull request the runs of the other system come from that pull request's own CI, so they arrive last.
    if (folder === 'runs-ci' && !existsSync(path.join(MATRIX, folder))) continue
    assert.deepEqual(readdirSync(path.join(MATRIX, folder)).sort(), filesFor(browsers).sort(), folder)
    // Three times each in Chromium on Windows, once elsewhere, as the README says.
    for (const { file, suite, browser, runs } of bodies.filter((body) => body.folder === folder && ['library', 'once', 'ordinary', 'stock'].includes(body.suite))) {
      const times = folder === 'runs' && browser.startsWith('chromium') ? 3 : 1
      const count = new Map()
      for (const run of runs) {
        const name = `${run.config} ${run.case} ${run.mode ?? ''}`
        count.set(name, (count.get(name) ?? 0) + 1)
      }
      assert.ok([...count.values()].every((n) => n === times), `${folder}/${file} (${suite}) has a case that did not run ${times} times`)
    }
    assert.equal(new Set(bodies.filter((body) => body.folder === folder).map(({ library }) => library.commit)).size, 1, folder)
  }
})

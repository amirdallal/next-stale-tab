// Which library a run used: the commit, the packed file and the compiled code. install.mjs writes it down when it packs,
// run.mjs puts it in every record, and test/unit/records.test.mjs compares it with the code in the tree.
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { RUN_ROOT, TEST } from './setups.mjs'

const ROOT = path.resolve(TEST, '..')
const NOTE = path.join(RUN_ROOT, 'library.json')
const sha256 = (data) => createHash('sha256').update(data).digest('hex')

/** One digest over the compiled files, by name and content. The README is in the packed file too, so that digest moves with it. */
export function distDigest(dist = path.join(ROOT, 'dist')) {
  const files = readdirSync(dist).filter((file) => file.endsWith('.js')).sort()
  return sha256(files.map((file) => `${file} ${sha256(readFileSync(path.join(dist, file)))}\n`).join(''))
}

const git = (...args) => spawnSync('git', args, { cwd: ROOT, encoding: 'utf8' }).stdout.trim()

export function noteLibrary(packed) {
  const note = {
    commit: git('rev-parse', 'HEAD'),
    // A run on edited files is for trying things out. Its records are refused by the unit test.
    edited: git('status', '--porcelain', '--', 'src', 'scripts/build.mjs', 'package.json', 'tsconfig.json', 'test/app', 'test/harness', 'test/matrix/*.mjs', 'test/tripwire/*.mjs') !== '',
    packed: sha256(readFileSync(packed)),
    dist: distDigest(),
  }
  writeFileSync(NOTE, `${JSON.stringify(note, null, 1)}\n`)
  return note
}
export const readLibrary = () => JSON.parse(readFileSync(NOTE, 'utf8'))

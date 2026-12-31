// Runs every unit test, and fails if the number of skipped ones is not the one expected: one on Node 20.9 (the memory test,
// see node.mjs), none on any newer version.
import { spawn } from 'node:child_process'
import { readdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const files = readdirSync(here).filter((file) => file.endsWith('.test.mjs')).sort().map((file) => path.join(here, file))
const expected = process.version.startsWith('v20.9.') ? 1 : 0

const child = spawn(process.execPath, ['--test', '--test-reporter=tap', ...files], { stdio: ['ignore', 'pipe', 'inherit'] })
let out = ''
child.stdout.on('data', (data) => {
  out += data
  process.stdout.write(data)
})
child.on('close', (status) => {
  const skipped = Number(/^# skipped (\d+)$/m.exec(out)?.[1] ?? NaN)
  if (skipped !== expected) console.error(`skipped tests: ${skipped}, expected ${expected} on Node ${process.version}`)
  process.exitCode = status !== 0 || skipped !== expected ? 1 : 0
})

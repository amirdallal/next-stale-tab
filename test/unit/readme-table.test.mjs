import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { README, apply } from '../matrix/readme-table.mjs'

test('the version table in the README is the one the raw runs give', () => {
  const readme = readFileSync(README, 'utf8')
  assert.equal(readme, apply(readme), 'stale table: run `node test/matrix/readme-table.mjs`')
})

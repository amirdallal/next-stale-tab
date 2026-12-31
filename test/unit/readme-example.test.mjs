import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { TEST } from '../harness/setups.mjs'
import { README } from '../matrix/readme-table.mjs'

test('the README\'s useActionState example is the one the matrix builds', () => {
  const readme = readFileSync(README, 'utf8')
  for (const [language, file] of [['js', 'actions.js'], ['jsx', 'note-form.js']]) {
    const code = readFileSync(path.join(TEST, 'app/with-library/app/readme', file), 'utf8')
    assert.ok(readme.includes(`\`\`\`${language}\n${code}\`\`\`\n`), `${file} is not in the README word for word`)
  }
})

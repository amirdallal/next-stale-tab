import assert from 'node:assert/strict'
import { test } from 'node:test'
import { classify } from '../../dist/index.js'

const error = (name, message, stack = '') => ({ name, message, stack })
const runtime = 'TypeError: l[e] is not a function\n    at d (http://127.0.0.1:4342/_next/static/chunks/webpack-1a2b.js:1:99)'

// The sentences as published, read in the installed packages on 2026-12-30: version, sentence.
const NOT_FOUND = [
  ['16.5.3', 'Server Action "40a1" was not found on the server. \nRead more: https://nextjs.org/docs/messages/failed-to-find-server-action'],
  ['15.5.31', 'Server Action "40a1" was not found on the server. \nRead more: https://nextjs.org/docs/messages/failed-to-find-server-action'],
]
const NO_FACTORY = [
  ['16.5.3', 'Module 6312 was instantiated because it was required from module 9907, but the module factory is not available.'],
  ['16.5.3', 'Module 6312 was instantiated as a runtime entry of chunk static/chunks/1.js, but the module factory is not available.'],
  ['15.5.31', 'Module 6312 was instantiated because it was required from module 9907, but the module factory is not available. It might have been deleted in an HMR update.'],
]

test('detect: each rule knows its own wording', () => {
  for (const [version, message] of NOT_FOUND) assert.equal(classify(error('UnrecognizedActionError', message))?.rule, 'action-name', version)
  for (const [version, message] of NO_FACTORY) assert.equal(classify(error('Error', message))?.rule, 'mixed-turbopack', version)
  assert.equal(classify(error('ChunkLoadError', 'x'))?.rule, 'chunk-name')
  assert.equal(classify(error('Error', 'Failed to load chunk /_next/a.js from module 12'))?.rule, 'chunk-words')
  assert.equal(classify(error('TypeError', 'l[e] is not a function', runtime))?.rule, 'mixed-webpack')
})
test('ordinary: the name UnrecognizedActionError with other words is the app\'s own error', () => {
  for (const message of ['', 'Invalid menu command', 'Server Action "x" was not found on the server.', `Menu: ${NOT_FOUND[0][1]}`])
    assert.equal(classify(error('UnrecognizedActionError', message)), null, message)
  assert.equal(classify(error('Error', NOT_FOUND[0][1])), null)
})
test('ordinary: a part of Turbopack\'s sentence is the app\'s own error', () => {
  for (const message of ['Label export: the module factory is not available on Sundays', `Log: ${NO_FACTORY[0][1]}`, `${NO_FACTORY[0][1]} Call us.`])
    assert.equal(classify(error('Error', message)), null, message)
})
test('ordinary: the same words from the app\'s own code are not webpack\'s', () => {
  const own = runtime.replace('chunks/webpack-1a2b.js', 'chunks/app/page-1a2b.js')
  assert.equal(classify(error('TypeError', 'l[e] is not a function', own)), null)
})
test('ordinary: a browser import() that fails matches no rule', () => {
  assert.equal(classify(error('TypeError', 'Failed to fetch dynamically imported module: http://x/y.js')), null)
})

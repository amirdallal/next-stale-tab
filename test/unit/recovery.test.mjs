import assert from 'node:assert/strict'
import { beforeEach, mock, test } from 'node:test'
import { createRecovery, oneReload } from '../../dist/index.js'
import { mockSetTimeout } from './node.mjs'

// The wait for a refused reload is 5 seconds; no test sits through it.
beforeEach(mockSetTimeout)

const chunk = () => Object.assign(new Error('Loading chunk 7 failed'), { name: 'ChunkLoadError' })
const action = () =>
  Object.assign(new Error('Server Action "x" was not found on the server. \nRead more: https://nextjs.org/docs/messages/failed-to-find-server-action'), { name: 'UnrecognizedActionError' })

function store() {
  const map = new Map()
  return { getItem: (key) => map.get(key) ?? null, setItem: (key, value) => void map.set(key, String(value)) }
}
function tab({ gone = true, text = false, online = true, storage = store(), now = () => 1_000_000, onReport = () => {} } = {}) {
  const seen = { reloads: 0, checks: 0, decisions: [] }
  const recovery = createRecovery({
    online: () => online,
    check: async () => (seen.checks++, { gone, asked: 3, missing: gone ? 1 : 0 }),
    hasText: () => (typeof text === 'function' ? text() : text),
    once: oneReload(() => storage, now),
    reload: () => void seen.reloads++,
    report: (decision) => (seen.decisions.push(decision.outcome), onReport(decision)),
  })
  return { recovery, seen, storage }
}

test('detect: a gone build reloads the tab', async () => {
  const { recovery, seen } = tab()
  assert.equal(await recovery.handle(chunk()), 'reloading')
  assert.equal(seen.reloads, 1)
})
test('check: a chunk error with every file still there does not reload', async () => {
  const { recovery, seen } = tab({ gone: false })
  assert.equal(await recovery.handle(chunk()), 'ordinary')
  assert.deepEqual([seen.reloads, seen.checks, recovery.status()], [0, 1, null])
})
test('check: an unknown action needs no file check, the server has answered', async () => {
  const { recovery, seen } = tab({ gone: false })
  assert.equal(await recovery.handle(action()), 'reloading')
  assert.equal(seen.checks, 0)
})
test('once: a failure after the reload stops, with the check on and the files there', async () => {
  const storage = store()
  await tab({ storage }).recovery.handle(chunk())
  const after = tab({ storage, gone: false })
  assert.equal(await after.recovery.handle(chunk()), 'stopped')
  assert.deepEqual([after.seen.reloads, after.recovery.status()], [0, 'stopped'])
})
test('once: a reload is possible again after ten minutes, not before', async () => {
  const storage = store()
  await tab({ storage, now: () => 1_000_000 }).recovery.handle(chunk())
  assert.equal(await tab({ storage, now: () => 1_000_000 + 599_999 }).recovery.handle(chunk()), 'stopped')
  assert.equal(await tab({ storage, now: () => 1_000_000 + 600_001 }).recovery.handle(chunk()), 'reloading')
})
test('once: no reload when the stamp cannot be kept', async () => {
  const blocked = { getItem: () => null, setItem: () => { throw new Error('blocked') } }
  const { recovery, seen } = tab({ storage: blocked })
  assert.equal(await recovery.handle(chunk()), 'stopped')
  assert.equal(seen.reloads, 0)
})
test('once: failures that arrive together make one reload', async () => {
  const { recovery, seen } = tab()
  const outcomes = await Promise.all([recovery.handle(chunk()), recovery.handle(chunk()), recovery.handle(action())])
  assert.deepEqual(outcomes, ['reloading', 'reloading', 'reloading'])
  assert.equal(seen.reloads, 1)
})
test('once: a reload that was refused becomes the message', async () => {
  const { recovery } = tab()
  await recovery.handle(chunk())
  mock.timers.tick(5000)
  assert.equal(recovery.status(), 'stopped')
})
test('typed-text: text on the page holds the reload', async () => {
  const { recovery, seen } = tab({ text: true })
  assert.equal(await recovery.handle(action()), 'unsaved')
  assert.deepEqual([seen.reloads, recovery.status()], [0, 'unsaved'])
})
test('typed-text: text typed while the check runs holds it too', async () => {
  let typed = false
  const { recovery, seen } = tab({ text: () => typed })
  const outcome = recovery.handle(chunk())
  typed = true
  assert.equal(await outcome, 'unsaved')
  assert.equal(seen.reloads, 0)
})
test('last look: text put back in the same moment holds, and the one reload is not spent', async () => {
  let typed = false
  const { recovery, seen, storage } = tab({ text: () => typed })
  const outcome = recovery.handle(action())
  typed = true
  assert.equal(await outcome, 'unsaved')
  assert.equal(seen.reloads, 0)
  typed = false
  assert.equal(await tab({ storage }).recovery.handle(action()), 'reloading')
})
test('last look: text put back by a listener holds, and the one reload is not spent', async () => {
  for (const by of ['report', 'subscriber']) {
    let typed = false
    const { recovery, seen, storage } = tab({ text: () => typed, onReport: () => (typed ||= by === 'report') })
    if (by === 'subscriber') recovery.subscribe(() => (typed = true))
    assert.equal(await recovery.handle(action()), 'unsaved', by)
    assert.deepEqual([seen.reloads, seen.decisions, recovery.status()], [0, ['reloading', 'unsaved'], 'unsaved'], by)
    assert.equal(await tab({ storage }).recovery.handle(action()), 'reloading', by)
  }
})
test('ordinary: offline is never a stale build', async () => {
  const { recovery, seen } = tab({ online: false })
  assert.equal(await recovery.handle(chunk()), 'ordinary')
  assert.equal(seen.reloads, 0)
})
test('ordinary: an error of the app is not even reported', async () => {
  const { recovery, seen } = tab()
  for (const thrown of [new Error('no'), new TypeError('e[o] is not a function'), null, 'text', undefined])
    assert.equal(await recovery.handle(thrown), 'ordinary')
  assert.deepEqual([seen.reloads, seen.checks, seen.decisions.length], [0, 0, 0])
})
test('typed-text: the server\'s own answer does not beat text on the page', async () => {
  const { recovery, seen } = tab({ text: true, gone: false })
  assert.equal(await recovery.handle(action()), 'unsaved')
  assert.equal(seen.reloads, 0)
})
test('once: a wrong answer from the server costs one reload, then stops', async () => {
  const storage = store()
  const first = tab({ storage, gone: false })
  assert.equal(await first.recovery.handle(action()), 'reloading')
  const after = tab({ storage, gone: false })
  assert.equal(await after.recovery.handle(action()), 'stopped')
  assert.equal(await after.recovery.handle(action()), 'stopped')
  assert.deepEqual([first.seen.reloads, after.seen.reloads], [1, 0])
})

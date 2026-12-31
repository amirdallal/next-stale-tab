import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { createRecovery, oneReload } from '../../dist/index.js'
import { withPageAge } from '../../dist/once.js'
import { mockSetTimeout } from './node.mjs'

beforeEach(mockSetTimeout)

const action = () =>
  Object.assign(new Error('Server Action "x" was not found on the server. \nRead more: https://nextjs.org/docs/messages/failed-to-find-server-action'), { name: 'UnrecognizedActionError' })
function store() {
  const map = new Map()
  return { map, getItem: (key) => map.get(key) ?? null, setItem: (key, value) => void map.set(key, String(value)) }
}
const page = (type, age) => ({ now: () => age, getEntriesByType: (kind) => (kind === 'navigation' && type ? [{ type }] : []) })

/** One tab that fails on every load, for as long as it reloads itself. Counts the reloads; five is a loop. */
async function lives({ storage = store(), onLoad = () => {}, how = 'reload' }) {
  let reloads = 0
  let outcome
  for (let more = true, type = 'navigate'; more && reloads < 5; type = how) {
    more = false
    onLoad(storage)
    const once = withPageAge(oneReload(() => storage, () => 1_000_000), page(type, 2000))
    const recovery = createRecovery({ online: () => true, check: async () => ({ gone: true, asked: 1, missing: 1 }), hasText: () => false, once, reload: () => (reloads++, (more = true)) })
    outcome = await recovery.handle(action())
  }
  return { reloads, outcome }
}

test('loop: a tab that fails on every load reloads once, then stops', async () => {
  assert.deepEqual(await lives({}), { reloads: 1, outcome: 'stopped' })
})
test('loop: an app that clears its storage on every load gets no second reload', async () => {
  assert.deepEqual(await lives({ onLoad: ({ map }) => map.clear() }), { reloads: 1, outcome: 'stopped' })
})
test('loop: the stamp alone stops a tab whose browser says nothing of a reload', async () => {
  assert.deepEqual(await lives({ how: 'navigate' }), { reloads: 1, outcome: 'stopped' })
})
test('loop, the limit: cleared storage and a page that then sends the tab on is not stopped', async () => {
  assert.equal((await lives({ onLoad: ({ map }) => map.clear(), how: 'navigate' })).reloads, 5)
})
test('page age: a page reloaded less than ten minutes ago has used its reload, an older one has not', () => {
  const used = (type, age) => withPageAge(oneReload(store), page(type, age)).used()
  assert.equal(used('reload', 599_999), true)
  assert.equal(used('reload', 600_001), false)
  for (const type of ['navigate', 'back_forward', undefined]) assert.equal(used(type, 10), false, type)
})
test('stamp: a reload that was refused counts, even if the app then clears its storage', () => {
  const storage = store()
  const once = oneReload(() => storage, () => 1_000_000)
  assert.equal(once.take(), true)
  storage.map.clear()
  assert.deepEqual([once.used(), once.take()], [true, false])
})
test('stamp: no reload when the stamp cannot be read at that moment', () => {
  const storage = store()
  oneReload(() => storage, () => 1_000_000).take()
  let reads = 0
  const flaky = { setItem: storage.setItem, getItem: (key) => { if (++reads <= 2) throw new Error('busy'); return storage.getItem(key) } }
  const once = oneReload(() => flaky, () => 1_000_001)
  assert.deepEqual([once.used(), once.take()], [false, false])
})

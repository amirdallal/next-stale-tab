import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { watchScripts } from '../../dist/index.js'
import { add, openPage } from './dom.mjs'

const URL_OF = 'https://site.test/_next/static/chunks/'
let entries
let asked
let answers
beforeEach(() => {
  openPage()
  entries = []
  asked = []
  answers = {}
  globalThis.PerformanceObserver = class {
    observe() {}
    disconnect() {}
    takeRecords() {
      return entries.splice(0)
    }
  }
  globalThis.fetch = async (src, { method }) => {
    asked.push(`${method} ${src.replace(URL_OF, '')}`)
    return { status: answers[src.replace(URL_OF, '')] ?? 200 }
  }
})
const entry = (file, initiatorType = 'script', responseStatus = 200) => ({ name: URL_OF + file, initiatorType, responseStatus })
const script = (file, attributes = {}) => add('script', { src: URL_OF + file, ...attributes })
const fire = (node, type) => node.dispatchEvent(new window.Event(type))

test('evidence: a script that ran and is gone means the build is gone', async () => {
  answers = { 'main.js': 404 }
  entries = [entry('main.js'), entry('other.js')]
  assert.deepEqual(await watchScripts(document).check(), { gone: true, asked: 2, missing: 1 })
})
test('evidence: a tag the browser never ran is not asked about', async () => {
  answers = { 'missing.js': 404 }
  script('missing.js', { type: 'application/json' })
  script('missing.js')
  entries = [entry('main.js')]
  const watch = watchScripts(document)
  fire(script('missing.js', { nomodule: '' }), 'load')
  assert.deepEqual(await watch.check(), { gone: false, asked: 1, missing: 0 })
  assert.deepEqual(asked, ['HEAD main.js'])
})
test('evidence: a preloaded file counts once a script has used it', async () => {
  answers = { 'later.js': 404 }
  entries = [entry('later.js', 'link')]
  const watch = watchScripts(document)
  fire(add('link', { rel: 'preload', href: `${URL_OF}later.js` }), 'load')
  assert.equal((await watch.check()).asked, 0)
  fire(script('later.js'), 'load')
  assert.deepEqual(await watch.check(), { gone: true, asked: 1, missing: 1 })
})
test('evidence: a file that failed is not asked about', async () => {
  answers = { 'bad.js': 404 }
  entries = [entry('bad.js', 'script', 404)]
  assert.equal((await watchScripts(document).check()).asked, 0)
})
test('evidence: without a status (WebKit, or an asset host) a script counts unless its error was seen', async () => {
  answers = { 'main.js': 404, 'bad.js': 404 }
  for (const responseStatus of [undefined, 0]) {
    const watch = watchScripts(document)
    fire(script('bad.js'), 'error')
    entries = ['main.js', 'bad.js'].map((file) => ({ ...entry(file), responseStatus }))
    assert.deepEqual(await watch.check(), { gone: true, asked: 1, missing: 1 }, String(responseStatus))
  }
})
test('evidence: a file that failed once and then ran is asked about', async () => {
  const watch = watchScripts(document)
  fire(script('main.js'), 'error')
  fire(script('main.js'), 'load')
  // The browser's list tells of the first try only now.
  entries = [entry('main.js', 'script', 404), entry('main.js')]
  assert.equal((await watch.check()).asked, 1)
})
test('one check at a time: ten errors on a hundred scripts ask a hundred times, not a thousand', async () => {
  entries = Array.from({ length: 100 }, (_, i) => entry(`${i}.js`))
  const watch = watchScripts(document)
  const results = await Promise.all(Array.from({ length: 10 }, () => watch.check()))
  assert.equal(asked.length, 100)
  assert.ok(results.every(({ asked: count }) => count === 100))
  await watch.check()
  assert.equal(asked.length, 200)
})

// The judge has to turn a corrupted record down. Each record below is what a real run writes; each corruption changes one
// thing in it that a broken library, or a broken harness, would change.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CASES } from '../matrix/cases.mjs'
import { isRight, libraryDid, ordinaryHolds, stockDid } from '../matrix/judge.mjs'
import { onceHolds } from '../matrix/once.mjs'
import { bodies } from '../matrix/read.mjs'

const caseOf = (id) => CASES.find((test) => test.id === id)
const seen = (more) => ({
  clientRelease: '1', serverRelease: '1', errorScreen: false, message: null, documents: 0, draft: null,
  uncaught: [], requests: [], traffic: ['200 rsc /shelves', '404 action /desk'], ...more,
})
const action = (outcome) => ({ kind: 'action', rule: 'action-name', outcome, check: null, typedIn: [] })
const kept = { where: '#page-draft', atEnd: 'x', kept: true }

const RECORDS = {
  reloaded: ['A-click', { clicked: true, worked: false, again: true, freshText: true, documentsAtEnd: 1, decisions: [action('reloading')], seen: seen({ clientRelease: '2', serverRelease: '2', documents: 1 }) }],
  held: ['A-click+text', { clicked: true, worked: false, decisions: [{ ...action('unsaved'), typedIn: ['page-draft'] }], link: { clicked: true, fullLoad: true, path: '/shelves', release: '2' }, seen: seen({ message: 'unsaved', draft: kept }) }],
  silent: ['F-click+text', { clicked: true, worked: false, decisions: [], seen: seen({ draft: kept, traffic: ['200 action /desk'] }) }],
  works: ['F-server-form', { clicked: true, worked: true, decisions: [], seen: seen({ serverRelease: '2', traffic: ['200 action /stamps'] }) }],
  'left alone': ['O10+after-deploy', { clicked: true, worked: false, decisions: [], seen: seen({ traffic: [], uncaught: [{ name: 'Error', message: 'the module factory is not available on Sundays' }] }) }],
}
const COMMON = {
  'the click never landed': (run) => (run.clicked = false),
  'the page could not be read': (run) => (run.seen.unreadable = 'closed'),
}
const CORRUPT = {
  reloaded: {
    'typed text was on the page': (run) => (run.decisions[0].typedIn = ['note']),
    'two decisions to reload': (run) => run.decisions.push(run.decisions[0]),
    'two page loads': (run) => (run.documentsAtEnd = 2),
    'still the old build in the browser': (run) => (run.seen.clientRelease = '1'),
    'still the old build on the server': (run) => (run.seen.serverRelease = '1'),
    'a message is up': (run) => (run.seen.message = 'stopped'),
    'an error screen': (run) => (run.seen.errorScreen = true),
    'the click does not work afterwards': (run) => (run.again = false),
    'the server knew the action': (run) => (run.seen.traffic = ['200 action /desk']),
    'no action was sent': (run) => (run.seen.traffic = []),
  },
  held: {
    'the text is gone': (run) => (run.seen.draft.kept = false),
    'nobody looked for the text': (run) => (run.seen.draft = null),
    'the page was loaded again': (run) => (run.seen.documents = 1),
    'no message': (run) => (run.seen.message = null),
    'the other message': (run) => (run.seen.message = 'stopped'),
    'the new build is on the page': (run) => (run.seen.clientRelease = '2'),
    'the link was no full load': (run) => (run.link.fullLoad = false),
    'the link led to the old build': (run) => (run.link.release = '1'),
    'the library also decided to reload': (run) => run.decisions.push(action('reloading')),
    'no action was sent': (run) => (run.seen.traffic = []),
  },
  silent: {
    'the text is gone': (run) => (run.seen.draft.kept = false),
    'the action failed': (run) => (run.seen.traffic = ['500 action /desk']),
    'no action was sent': (run) => (run.seen.traffic = []),
    'a message is up': (run) => (run.seen.message = 'stopped'),
    'the new build is on the page': (run) => (run.seen.clientRelease = '2'),
    'an error was raised': (run) => run.seen.uncaught.push({ name: 'Error', message: 'x' }),
  },
  works: {
    'the click did nothing': (run) => (run.worked = false),
    'the action failed': (run) => (run.seen.traffic = ['404 action /stamps']),
    'the page was loaded again': (run) => (run.seen.documents = 1),
  },
  'left alone': {
    'the error was never raised': (run) => (run.seen.uncaught = []),
    'a message is up': (run) => (run.seen.message = 'stopped'),
    'the library held a reload': (run) => run.decisions.push(action('unsaved')),
  },
}

for (const [word, [id, record]] of Object.entries(RECORDS))
  test(`judge: a good "${word}" record passes, and every corrupted one is wrong`, () => {
    assert.equal(libraryDid(record, caseOf(id)), word)
    for (const [what, spoil] of Object.entries({ ...COMMON, ...CORRUPT[word] })) {
      const bad = structuredClone(record)
      spoil(bad)
      assert.equal(libraryDid(bad, caseOf(id)), 'wrong', what)
    }
  })
test('judge: a chunk case needs the missing chunk and a check that found the build gone', () => {
  const decision = { kind: 'chunk', rule: 'chunk-name', outcome: 'reloading', check: { gone: true, asked: 9, missing: 1 }, typedIn: [] }
  const run = { ...structuredClone(RECORDS.reloaded[1]), decisions: [decision] }
  Object.assign(run.seen, { traffic: [], requests: [{ kind: 'script', status: 404 }] })
  assert.equal(libraryDid(run, caseOf('B-import')), 'reloaded')
  assert.equal(libraryDid({ ...run, seen: { ...run.seen, requests: [] } }, caseOf('B-import')), 'wrong')
  assert.equal(libraryDid({ ...run, decisions: [{ ...decision, check: { gone: false, asked: 9, missing: 0 } }] }, caseOf('B-import')), 'wrong')
})
test('judge: a second reload is never "one reload, then stop"', () => {
  const run = { case: 'once', mode: 'no-stamp', reloads: 1, message: 'stopped', decisions: [action('reloading'), action('stopped')] }
  assert.equal(onceHolds(run), true)
  assert.equal(onceHolds({ ...run, reloads: 2 }), false)
  assert.equal(onceHolds({ ...run, message: null }), false)
  assert.equal(onceHolds({ ...run, decisions: [action('reloading'), action('reloading'), action('stopped')] }), false)
})
test('judge: an ordinary error that was not raised, not asked about or answered with a reload is wrong', () => {
  const cleared = { outcome: 'ordinary', check: { gone: false, asked: 9, missing: 0 } }
  const run = { id: 'O11', clicked: true, reloads: 0, message: false, decisions: [cleared], seen: { errorScreen: false } }
  assert.equal(ordinaryHolds(run), true)
  for (const spoiled of [{ decisions: [] }, { reloads: 1 }, { message: 'stopped' }, { clicked: false }, { decisions: [{ outcome: 'ordinary', check: null }] }])
    assert.equal(ordinaryHolds({ ...run, ...spoiled }), false, JSON.stringify(spoiled))
  assert.equal(ordinaryHolds({ ...run, id: 'O12' }), false)
  assert.equal(ordinaryHolds({ ...run, id: 'O12', decisions: [] }), true)
})
test('judge: what is stored with each record is what the judge says of it now', () => {
  for (const { suite, setup, folder, file, runs } of bodies)
    for (const run of runs) {
      const where = `${folder}/${file} ${run.config ?? ''} ${run.case ?? run.what} ${run.mode ?? ''}`
      assert.equal(isRight(suite, run, setup), run.ok, where)
      if (suite === 'library') assert.equal(libraryDid(run, caseOf(run.case)), run.did, where)
      if (suite === 'stock') assert.equal(stockDid(run), run.did, where)
    }
})

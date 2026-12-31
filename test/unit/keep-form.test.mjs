// The form wrapper, in the React that Next.js 16.5.3 asks for, on a page without a browser. The same is run in real browsers
// by the matrix cases `+wrapped`, `+wrapped-plain` and `+two-forms`.
import assert from 'node:assert/strict'
import { before, beforeEach, test } from 'node:test'
import { add, openPage } from './dom.mjs'

const STALE = Object.assign(new Error('Server Action "x" was not found on the server. \nRead more: https://nextjs.org/docs/messages/failed-to-find-server-action'), { name: 'UnrecognizedActionError' })
const LOOK_ALIKE = Object.assign(new Error('Loading the price list failed'), { name: 'ChunkLoadError' })
const STAMP = 'next-stale-tab:reloaded-at'

let React
let createRoot
let keepForm
let status
before(async () => {
  openPage()
  globalThis.PerformanceObserver = class { observe() {} disconnect() {} takeRecords() { return [] } }
  React = await import('react')
  ;({ createRoot } = await import('react-dom/client'))
  ;({ keepForm } = await import('../../dist/react.js'))
  const { staleTab } = await import('../../dist/index.js')
  status = () => staleTab().status()
})
beforeEach(() => {
  document.body.replaceChildren()
  // A mark holds every reload: jsdom has none, and these tests are about the form.
  add('i', { 'data-hold-reload': 'true' })
  window.sessionStorage.clear()
})

const settle = async () => { for (let i = 0; i < 12; i++) await new Promise((resolve) => setTimeout(resolve, 2)) }
const later = () => {
  let done
  const promise = new Promise((resolve, reject) => (done = { resolve, reject }))
  return { promise, ...done }
}
const Form = ({ id, action }) => React.createElement('form', { id, action }, React.createElement('textarea', { name: 'note' }))
function StateForm({ id, action }) {
  const [, submit] = React.useActionState(action, 'none')
  return Form({ id, action: submit })
}
async function draw(...elements) {
  createRoot(add('main')).render(React.createElement(React.Fragment, null, ...elements))
  await settle()
}
const note = (id) => document.querySelector(`#${id} textarea`)
const send = (id, text) => {
  note(id).value = text
  document.getElementById(id).requestSubmit()
}

test('keep the form: a form whose action failed keeps its text, one whose action worked is emptied', async () => {
  await draw(React.createElement(Form, { id: 'bad', action: keepForm(async () => { throw STALE }) }), React.createElement(Form, { id: 'good', action: keepForm(async () => {}) }))
  send('bad', 'one')
  await settle()
  send('good', 'two')
  await settle()
  assert.deepEqual([note('bad').value, note('good').value, status()], ['one', '', 'unsaved'])
})
test('keep the form: two forms that fail together both keep their text', async () => {
  const [first, second] = [later(), later()]
  const action = keepForm((form) => (form.get('note') === 'one' ? first : second).promise)
  await draw(React.createElement(Form, { id: 'a', action }), React.createElement(Form, { id: 'b', action }))
  send('a', 'one')
  send('b', 'two')
  first.reject(STALE)
  second.reject(STALE)
  await settle()
  assert.deepEqual([note('a').value, note('b').value], ['one', 'two'])
})
test('keep the form: another form submitted before the reset does not end the hold', async () => {
  const slow = later()
  await draw(React.createElement(Form, { id: 'a', action: keepForm(async () => { throw STALE }) }), React.createElement(Form, { id: 'b', action: () => slow.promise }))
  send('b', 'two')
  send('a', 'one')
  await settle()
  send('b', 'two again')
  slow.resolve()
  await settle()
  assert.equal(note('a').value, 'one')
})
test('keep the form: an action that had to wait its turn keeps its own form', async () => {
  const [first, second] = [later(), later()]
  let call = 0
  const action = keepForm((_state, _form) => (++call === 1 ? first : second).promise)
  await draw(React.createElement(StateForm, { id: 'a', action }), React.createElement(Form, { id: 'b', action: async () => {} }))
  send('a', 'one')
  send('a', 'one, corrected')
  send('b', 'two')
  first.resolve('saved')
  await settle()
  assert.equal(call, 2)
  second.reject(STALE)
  await settle()
  assert.equal(note('a').value, 'one, corrected')
})
test('keep the form: after that one reset, a reset by the person works', async () => {
  await draw(React.createElement(Form, { id: 'a', action: keepForm(async () => { throw STALE }) }))
  send('a', 'one')
  await settle()
  assert.equal(note('a').value, 'one')
  document.getElementById('a').reset()
  assert.equal(note('a').value, '')
})
test('ordinary: soon after a reload, an error that only reads like a stale one is still thrown', async () => {
  window.sessionStorage.setItem(STAMP, String(Date.now()))
  await assert.rejects(keepForm(async () => { throw LOOK_ALIKE })(new FormData()), LOOK_ALIKE)
  assert.equal(status(), 'stopped')
  await assert.rejects(keepForm(async () => { throw LOOK_ALIKE })('state', new FormData()), LOOK_ALIKE)
})
test('ordinary: any other error is thrown as before', async () => {
  const own = new Error('No such shelf')
  await assert.rejects(keepForm(async () => { throw own })(new FormData()), own)
})
test('soon after a reload, an action the server does not know still keeps the form', async () => {
  window.sessionStorage.setItem(STAMP, String(Date.now()))
  assert.equal(await keepForm(async () => { throw STALE })('state', new FormData()), 'state')
  assert.equal(status(), 'stopped')
})

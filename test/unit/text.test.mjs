import assert from 'node:assert/strict'
import { test } from 'node:test'
import { setFlagsFromString } from 'node:v8'
import { runInNewContext } from 'node:vm'
import { watchText } from '../../dist/index.js'
import { add, openPage, press, type } from './dom.mjs'
import { JSDOM_KEEPS_NODES } from './node.mjs'

const watch = (html, options) => (openPage(html, options), watchText(document))
const field = (id = 'a') => document.getElementById(id)

test('unsure: typed before the start, with the default kept in step, holds', () => {
  openPage('<input id="a">', { keys: 5 })
  type(field()).defaultValue = 'draft'
  assert.equal(watchText(document).present(), true)
})
test('unsure: a text box typed in before the start holds', () => {
  openPage('<div id="a" contenteditable="true"></div>', { keys: 5 })
  type(field())
  assert.equal(watchText(document).present(), true)
})
test('unsure: keys the browser counts only after the start hold too, whatever was typed since', () => {
  for (const after of [() => {}, () => type(add()).remove()]) {
    openPage('<div id="a" contenteditable="true"></div>')
    type(field())
    const text = watchText(document)
    after()
    assert.equal(text.present(), false)
    window.performance.eventCounts.set('keydown', 3)
    assert.equal(text.present(), true)
  }
})
test('unsure: a page the app filled and nobody touched does not hold', () => {
  const text = watch('<input id="a" value="Lantern oil"><textarea>Order more</textarea>')
  assert.equal(text.present(), false)
})
test('unsure: a page the app filled holds if the person had typed before the start, not if they had clicked', () => {
  assert.equal(watch('<input id="a" value="Lantern oil">', { keys: 1 }).present(), true)
  assert.equal(watch('<input id="a" value="Lantern oil">', { touched: true }).present(), false)
  assert.equal(watch('<div data-hold-reload="false"><input id="a" value="Lantern oil"></div>', { keys: 1 }).present(), false)
})
test('unsure: a browser that does not count keys is asked whether the page was touched, and silence is a yes', () => {
  for (const [activation, holds] of [[{ hasBeenActive: false }, false], [{ hasBeenActive: true }, true], [undefined, true]]) {
    openPage('<input id="a" value="Lantern oil">')
    Object.defineProperty(window.performance, 'eventCounts', { value: undefined })
    Object.defineProperty(window.navigator, 'userActivation', { value: activation })
    assert.equal(watchText(document).present(), holds)
  }
})
test('unsure: text that was there before the first key is the page\'s, text that came later is not', () => {
  const text = watch('<input id="a"><input id="b" value="Lantern oil">')
  type(field()).remove()
  assert.equal(text.present(), false)
  const late = add('input', { value: 'Lantern oil' })
  assert.equal(text.present(), true)
  late.remove()
  field('b').defaultValue = 'Changed by the app'
  assert.equal(text.present(), true)
})
test('unsure: read-only, disabled and invisible fields and editors count, type="hidden" does not', () => {
  for (const [tag, attributes, holds] of [
    ['input', { readonly: '' }, true],
    ['input', { disabled: '' }, true],
    ['input', { style: 'display:none' }, true],
    ['input', { type: 'password' }, true],
    ['input', { type: 'hidden' }, false],
    ['input', { type: 'checkbox', checked: '' }, false],
  ]) {
    const text = watch('<input id="a">')
    type(field()).remove()
    add(tag, { value: 'Lantern oil', ...attributes })
    assert.equal(text.present(), holds, JSON.stringify(attributes))
  }
  const text = watch('<input id="a">')
  type(field()).remove()
  add('div', { contenteditable: 'true' }).textContent = '\u200b'
  assert.equal(text.present(), false)
  add('div', { contenteditable: 'true' }).append(document.createElement('img'))
  assert.equal(text.present(), true)
})
test('unsure: keys in a waived field, and keys that write nothing, are not typing', () => {
  const text = watch('<input id="a" data-hold-reload="false"><input id="b">')
  type(field()).remove()
  for (const key of ['Tab', 'Shift', 'ArrowLeft', 'Escape']) press(field('b'), key)
  add('input', { value: 'Lantern oil' })
  assert.equal(text.present(), false)
})
test('unsure: the page\'s text is noted before the app\'s own code hears the key', () => {
  openPage('<input id="a"><input id="b">')
  // React listens on the document, and was there first.
  document.addEventListener('keydown', () => (field('b').defaultValue = 'DRAFT'), true)
  const text = watchText(document)
  type(field()).remove()
  assert.equal(field('b').value, 'DRAFT')
  assert.equal(text.present(), true)
})
test('unsure: a masked field that cancels the key and writes by itself holds', () => {
  const text = watch('<input id="a">')
  field().addEventListener('keydown', (event) => (event.preventDefault(), (field().defaultValue = '(5')))
  press(field(), '5')
  assert.equal(text.present(), true)
})
test('a paste into a paragraph of an editor that draws it itself holds', () => {
  for (const kind of ['paste', 'drop']) {
    const text = watch('<div id="a" contenteditable="true"><p id="p"></p></div>')
    field().addEventListener(kind, (event) => (event.preventDefault(), field('p').append('draft')))
    field('p').dispatchEvent(new window.Event(kind, { bubbles: true, cancelable: true, composed: true }))
    assert.equal(text.present(), true, kind)
  }
})
test('moved text: the 101st draft drawn again holds', () => {
  const text = watch()
  for (let i = 0; i <= 100; i++) type(add(), `text ${i}`).remove()
  add('input', { value: 'text 100' })
  assert.equal(text.present(), true)
})
test('moved text: a draft drawn again in other letters, and a password drawn again, hold', () => {
  for (const [kind, before, after] of [['text', 'abc', 'ABC'], ['password', 'abc', 'abc']]) {
    const text = watch(`<input id="a" type="${kind}">`)
    type(field(), before).remove()
    add('input', { type: kind, value: after })
    assert.equal(text.present(), true, kind)
  }
})
test('a letter in a number field holds, although the field says it is empty', () => {
  const text = watch('<input id="a" type="number">')
  type(field(), '')
  Object.defineProperty(field(), 'validity', { value: { badInput: true } })
  assert.equal(text.present(), true)
})
test('marks and fields inside an open web component count, and a mark around the component does too', () => {
  const text = watch('<div id="a"></div>')
  const root = field().attachShadow({ mode: 'open' })
  const inner = type(add('input', {}, root))
  assert.equal(text.present(), true)
  field().setAttribute('data-hold-reload', 'false')
  assert.equal(text.present(), false)
  inner.remove()
  add('canvas', { 'data-hold-reload': 'true' }, root)
  assert.equal(text.present(), true)
})
test('removed fields: nothing keeps a removed password field in memory', { skip: JSDOM_KEEPS_NODES }, async () => {
  setFlagsFromString('--expose-gc')
  const collect = runInNewContext('gc')
  const text = watch()
  const lost = (() => {
    const secret = type(add('input', { type: 'password' }), 'dummy')
    secret.remove()
    return new WeakRef(secret)
  })()
  // jsdom remembers the answer to its last query, with every node in it. A browser does not.
  assert.equal([...document.querySelectorAll('*')].length, 3)
  for (let i = 0; i < 20 && lost.deref(); i++) {
    await new Promise((resolve) => setTimeout(resolve, 10))
    collect()
  }
  assert.equal(lost.deref(), undefined)
  assert.equal(text.present(), false)
})

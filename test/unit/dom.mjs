// A page without a browser, for the unit tests: jsdom, plus the two things it does not have. The same rules are run in real
// browsers by test/matrix/text.mjs.
import { JSDOM } from 'jsdom'

/** Puts a fresh page on `globalThis`. `keys`: how many the browser has counted so far. `touched`: was there any click or key. */
export function openPage(html = '', { keys = 0, touched = keys > 0 } = {}) {
  const { window } = new JSDOM(`<!doctype html><body>${html}</body>`, { url: 'https://site.test/desk' })
  Object.defineProperty(window.performance, 'eventCounts', { value: new Map([['keydown', keys], ['click', 9], ['input', 9]]), configurable: true })
  Object.defineProperty(window.navigator, 'userActivation', { value: { hasBeenActive: touched }, configurable: true })
  Object.defineProperty(window.HTMLElement.prototype, 'isContentEditable', {
    get() {
      return this.closest('[contenteditable]')?.getAttribute('contenteditable') === 'true'
    },
  })
  const names = ['document', 'navigator', 'Element', 'HTMLElement', 'HTMLInputElement', 'HTMLSelectElement', 'HTMLScriptElement', 'HTMLFormElement', 'FormData', 'CustomEvent']
  for (const name of names) Object.defineProperty(globalThis, name, { value: window[name], configurable: true, writable: true })
  Object.defineProperty(globalThis, 'window', { value: window, configurable: true, writable: true })
  return window
}

export function add(tag = 'input', attributes = {}, parent = document.body) {
  const node = document.createElement(tag)
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value)
  return parent.appendChild(node)
}
const send = (node, type, more = {}) => node.dispatchEvent(Object.assign(new window.Event(type, { bubbles: true, cancelable: true, composed: true }), more))
/** One key and what it writes, in the browser's order. */
export function type(node, text = 'draft') {
  send(node, 'keydown', { key: text[0] })
  send(node, 'beforeinput')
  if ('value' in node) node.value = text
  else node.textContent = text
  send(node, 'input')
  return node
}
export const press = (node, key) => send(node, 'keydown', { key })

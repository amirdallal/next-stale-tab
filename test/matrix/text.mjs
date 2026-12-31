// The text-on-page test on its own, in a real browser, on a page with no framework: which edits hold a reload.
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { TEST } from '../harness/setups.mjs'

const PAGE = `<!doctype html><form id="f">
<input id="plain"><input id="given" value="from the server"><textarea id="area"></textarea>
<input id="tick" type="checkbox"><select id="pick"><option>a</option><option>b</option></select>
<input id="secret" type="password"></form>
<div id="rich" contenteditable="true" style="min-height:1em"></div><input id="range" type="range"><div data-hold-reload="false"><input id="search"></div>
<div id="flag"></div><open-box id="open"></open-box><closed-box id="closed"></closed-box>`

const type = (selector, text = 'abc') => async (page) => {
  await page.click(selector)
  await page.keyboard.type(text)
}
const nothing = async () => {}
const gone = async (page) => (await type('#plain')(page), await page.evaluate(() => document.querySelector('#plain').remove()))
/** The app draws a new field. Its text is the field's default, as with a field React holds. */
const arrive = (attributes, tag = 'input', text = '') => (page) =>
  page.evaluate(([name, given, words]) => {
    const node = document.createElement(name)
    for (const [key, value] of Object.entries(given)) node.setAttribute(key, value)
    node.append(words)
    document.body.append(node)
  }, [tag, attributes, text])

// [what is on the page, does it hold the reload, what happens after the library starts, what happens before]
const STEPS = [
  ['nothing touched', false, nothing],
  ['an input', true, type('#plain')],
  ['a textarea', true, type('#area')],
  ['a password', true, type('#secret')],
  ['typed, then deleted', false, async (page) => (await type('#plain', 'a')(page), await page.keyboard.press('Backspace'))],
  ['a field the server filled, edited', true, type('#given')],
  ['a rich text box', true, type('#rich')],
  ['a rich editor that cancels the edit and draws it itself', true, async (page) => {
    await page.evaluate(() => {
      const rich = document.querySelector('#rich')
      rich.addEventListener('beforeinput', (event) => (event.preventDefault(), rich.append(event.data ?? '')))
    })
    await type('#rich')(page)
  }],
  ['a ticked box', true, async (page) => page.click('#tick')],
  ['a box ticked and unticked', false, async (page) => (await page.click('#tick'), await page.click('#tick'))],
  ['a slider, moved', true, async (page) => (await page.focus('#range'), await page.keyboard.press('ArrowRight'))],
  ['a choice in a list', true, async (page) => page.selectOption('#pick', 'b')],
  ['a form that was reset', false, async (page) => (await type('#plain')(page), await page.selectOption('#pick', 'b'), await page.evaluate(() => document.querySelector('#f').reset()))],
  ['a field inside an open web component', true, async (page) => type('#open input')(page)],
  ['a field inside a closed web component', true, async (page) => {
    await page.focus('#closed')
    await page.keyboard.type('abc')
  }],
  ['a field the app says is not worth keeping', false, type('#search')],
  ['something the app marks as unsaved', true, async (page) => page.evaluate(() => document.querySelector('#flag').setAttribute('data-hold-reload', 'true'))],
  ['something the app marks as saved', false, async (page) => page.evaluate(() => document.querySelector('#flag').setAttribute('data-hold-reload', 'false'))],
  ['text whose field was drawn again', true, async (page) => {
    await type('#area')(page)
    await page.evaluate(() => {
      const old = document.querySelector('#area')
      const fresh = Object.assign(document.createElement('textarea'), { id: 'area', defaultValue: old.value })
      old.replaceWith(fresh)
    })
  }],
  ['text whose field is gone', false, async (page) => (await type('#area')(page), await page.evaluate(() => document.querySelector('#area').remove()))],
  ['a letter in a number field', true, async (page) => {
    await arrive({ type: 'number', id: 'count' })(page)
    await type('#count', 'e')(page)
  }],

  // What the library cannot tell, before it starts.
  ['typed before the start, the default kept in step', true, nothing, { before: async (page) => (await type('#plain')(page), await page.evaluate(() => (document.querySelector('#plain').defaultValue = 'abc'))) }],
  ['a rich text box typed in before the start', true, nothing, { before: type('#rich') }],
  ['filled by the page, a key before the start', true, nothing, { before: async (page) => (await type('#plain', 'a')(page), await page.keyboard.press('Backspace')) }],
  ['the same, and the app says it is not worth keeping', false, async (page) => page.evaluate(() => document.querySelector('#f').setAttribute('data-hold-reload', 'false')), { before: async (page) => (await type('#plain', 'a')(page), await page.keyboard.press('Backspace')) }],
  ['filled by the page, only a click before the start', false, nothing, { keys: false, before: async (page) => page.click('#tick', { clickCount: 2 }) }],
  // WebKit has not counted this key when the library starts.
  ['typed at the very moment of the start', true, nothing, { starts: true, before: async (page, start) => {
    await page.evaluate((code) => {
      addEventListener('input', () => document.body.append(Object.assign(document.createElement('script'), { textContent: code })), { once: true })
    }, start)
    await type('#rich', 'a')(page)
  } }],

  // What it cannot tell once the person has typed. `#plain` is typed in and then gone.
  ['filled before the first key', false, gone],
  ['filled after the first key', true, async (page) => (await gone(page), await arrive({ value: 'Lantern oil' })(page))],
  ['filled after the first key, read-only', true, async (page) => (await gone(page), await arrive({ value: 'Lantern oil', readonly: '' })(page))],
  ['filled after the first key, disabled', true, async (page) => (await gone(page), await arrive({ value: 'Lantern oil', disabled: '' })(page))],
  ['filled after the first key, not displayed', true, async (page) => (await gone(page), await arrive({ value: 'Lantern oil', style: 'display:none' })(page))],
  ['filled after the first key, type="hidden"', false, async (page) => (await gone(page), await arrive({ value: 'Lantern oil', type: 'hidden' })(page))],
  ['an editor filled after the first key', true, async (page) => (await gone(page), await arrive({ contenteditable: 'true' }, 'div', 'Lantern oil')(page))],
  ['filled after typing only where the app said it is not worth keeping', false, async (page) => (await type('#search')(page), await arrive({ value: 'Lantern oil' })(page))],
  ['typed text drawn again in other letters', true, async (page) => (await gone(page), await arrive({ value: 'ABC' })(page))],
  ['a password drawn again', true, async (page) => {
    await type('#secret')(page)
    await page.evaluate(() => document.querySelector('#secret').remove())
    await arrive({ type: 'password', value: 'abc' })(page)
  }],
  ['an editor drawn again', true, async (page) => {
    await type('#rich')(page)
    await page.evaluate(() => document.querySelector('#rich').remove())
    await arrive({ contenteditable: 'true' }, 'div', 'abc')(page)
  }],
  ['the 101st text drawn again', true, async (page) => {
    await page.evaluate(() => {
      for (let i = 0; i < 101; i++) {
        const field = document.body.appendChild(document.createElement('input'))
        field.value = `text ${i}`
        field.dispatchEvent(new InputEvent('input', { bubbles: true }))
        field.remove()
      }
    })
    await arrive({ value: 'text 100' })(page)
  }],

  // Known to be missed. The README says so.
  ['text in an iframe', false, async (page) => {
    await page.evaluate(() => (document.body.appendChild(document.createElement('iframe')).contentDocument.body.innerHTML = '<input id="inside">'))
    const inside = page.frames()[1]
    await inside.click('#inside')
    await page.keyboard.type('abc')
  }, { limit: true }],
  ['text in a closed shadow root on a plain element', false, async (page) => {
    await page.evaluate(() => {
      const root = document.querySelector('#flag').attachShadow({ mode: 'closed', delegatesFocus: true })
      root.innerHTML = '<input>'
      root.querySelector('input').focus()
    })
    await page.keyboard.type('abc')
  }, { limit: true }],
]

export async function textRuns(browser) {
  const code = readFileSync(path.join(TEST, '..', 'dist', 'text.js'), 'utf8').replaceAll('export ', '')
  const boxes = `for (const mode of ['open', 'closed']) customElements.define(mode + '-box', class extends HTMLElement {
    constructor() { super(); const root = this.attachShadow({ mode, delegatesFocus: true }); root.innerHTML = '<input>' } })`
  return Promise.all(
    STEPS.map(async ([what, expected, act, { before = nothing, starts = false, keys = true, limit = false } = {}]) => {
      const page = await browser.newPage()
      const start = `${boxes};${code};window.watch = watchText(document)`
      const run = async () => {
        // The library starts from the page itself. Playwright's `evaluate` counts as a touch of the page, so it may come
        // before the start only where the person has touched the page by then anyway.
        const early = before === nothing
        await page.route('http://page.test/', (route) => route.fulfill({ contentType: 'text/html', body: early ? `${PAGE}<script>${start}</script>` : PAGE }))
        await page.goto('http://page.test/')
        await before(page, start)
        if (!early && !starts) await page.addScriptTag({ content: start })
        // No real look comes before the next frame: the library first waits for an answer from the server.
        if (!early && keys) await page.waitForFunction(() => performance.eventCounts.get('keydown') > 0, null, { timeout: 10_000 })
        await act(page)
        return page.evaluate(() => window.watch.present())
      }
      const held = await run().catch((error) => String(error).slice(0, 200))
      await page.close()
      return { what, expected, limit, held, ok: held === expected }
    }),
  )
}

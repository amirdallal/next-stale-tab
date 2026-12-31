// Is there anything on the page that the person put in and a reload would lose?
//
// Found without help: a field or editor the person edited that still holds something, and a field whose value is not the
// one the page gave it. A field drawn again, or one React holds, looks as if the page had filled it. So once the person may
// have typed, text that turns up in a field counts as theirs, unless it was already there before the first key.
// An app can say more with one attribute, on a field or on anything around it:
//   data-hold-reload="true"   something here would be lost, whatever the fields look like (a drawing, a custom editor)
//   data-hold-reload="false"  nothing here is worth holding for (a search box, a form that has been saved)

export interface TextWatch {
  present(): boolean
  stop(): void
}

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
const FIELDS = 'input, textarea, select'
const NOT_TYPED = ['button', 'submit', 'reset', 'image', 'hidden']
const TICKED = ['checkbox', 'radio']
const SET = ['range', 'color']
// `beforeinput` as well: some rich editors cancel it and draw the letters themselves, so no `input` follows.
const EDITS = ['input', 'change', 'beforeinput']
// Heard before any of the app's own code can move text from one field to another.
const FIRST_SIGNS = ['keydown', 'paste', 'drop', 'compositionstart', ...EDITS]
const PICTURES = 'img, video, audio, canvas, svg, iframe, object, embed, table, hr'

const isField = (node: Element): node is Field => node.matches(FIELDS) && !NOT_TYPED.includes((node as Field).type)
const isTicked = (node: Field): node is HTMLInputElement => node instanceof HTMLInputElement && TICKED.includes(node.type)
const isSet = (node: Field): node is HTMLInputElement => node instanceof HTMLInputElement && SET.includes(node.type)
const isTyped = (node: Field) => !(node instanceof HTMLSelectElement) && !isTicked(node) && !isSet(node)
const isEditor = (node: Element) => node.hasAttribute('contenteditable') && (node as HTMLElement).isContentEditable === true
// A web component that keeps its fields to itself: the page only sees that something in it was edited.
const isClosed = (node: Element) => node.localName.includes('-') && node.shadowRoot === null
const takesText = (node: Element) => (isField(node) ? isTyped(node) : isEditor(node) || isClosed(node))
// Keys that write nothing have a name. A phone or an input method may not say which key it was.
const mayWrite = (event: Event) => event.type !== 'keydown' || (event as KeyboardEvent).key?.length === 1 || !/^(Tab|Escape|Shift|Control|Alt|Meta|CapsLock|Arrow\w+|Home|End|Page\w+|F\d+)$/.test((event as KeyboardEvent).key)

function choiceChanged(node: Field): boolean {
  if (isTicked(node)) return node.checked !== node.defaultChecked
  if (isSet(node)) return node.value !== node.defaultValue
  const options = [...(node as HTMLSelectElement).options]
  const given = options.filter((option) => option.defaultSelected)
  const first = given.length > 0 ? given : options.slice(0, 1)
  return options.some((option) => option.selected !== first.includes(option))
}
/** What is in a text field or an editor. Empty means nothing would be lost. */
function textIn(node: Element): string {
  // A number field says it is empty while it shows something that is not a number.
  if (isField(node)) return node.value || (node.validity?.badInput ? 'not a number' : '')
  const words = (node.textContent ?? '').replace(/[\u200b-\u200d\u2060\ufeff]/g, '').trim()
  const pictures = node.querySelectorAll(PICTURES).length
  return pictures > 0 ? `${words} and ${pictures} more` : words
}
const holds = (node: Element) => (isField(node) && !isTyped(node) ? choiceChanged(node) : isClosed(node) || textIn(node) !== '')
const differs = (node: Element) => isField(node) && isTyped(node) && textIn(node) !== '' && node.value !== (node as HTMLInputElement).defaultValue || (isField(node) && node.validity?.badInput === true)

/** Every element of the page, those inside open web components too. */
function everything(root: Document | ShadowRoot): Element[] {
  return [...root.querySelectorAll('*')].flatMap((node) => (node.shadowRoot ? [node, ...everything(node.shadowRoot)] : [node]))
}
function waived(node: Element): boolean {
  const marked = node.closest('[data-hold-reload]')
  if (marked) return marked.getAttribute('data-hold-reload') === 'false'
  const root = node.getRootNode()
  return 'host' in root && waived((root as ShadowRoot).host)
}

/**
 * Has the person typed on this page while nobody listened? The browser counts the events of each page, heard or not, so a
 * count above what was heard is a yes. It is asked at each look, not only at the start: WebKit counts a key with the next
 * frame, and a busy page draws late.
 */
function typedUnheard(view: Window, heard: Map<string, number>): boolean {
  // Not `input`: WebKit counts a tick in a box as one.
  return ['keydown', 'beforeinput', 'compositionstart', 'drop'].some((type) => (view.performance.eventCounts?.get(type) ?? 0) > (heard.get(type) ?? 0))
}
/** A browser that does not count can say whether the page was touched at all. One that says nothing is taken for a yes. */
const touchedBefore = (view: Window) => !view.performance.eventCounts && (view.navigator.userActivation?.hasBeenActive ?? true)

export function watchText(doc: Document): TextWatch {
  const view = doc.defaultView as Window
  // Neither of these keeps a field that has left the page, or anything the person typed.
  const edited = new WeakSet<Element>()
  const given = new WeakMap<Element, string>()
  // If they may have typed before the start, no field on the page can be vouched for, whatever `given` says.
  let typedEarly = touchedBefore(view)
  let mayHaveTyped = false
  const heard = new Map<string, number>()

  const onSign = (event: Event) => {
    // The browser counts only what the person did, not what a script sent.
    if (event.isTrusted) heard.set(event.type, (heard.get(event.type) ?? 0) + 1)
    // The path, so a field inside an open web component is found, and the editor around the paragraph that was pasted into.
    const path = event.composedPath().filter((step) => step instanceof Element)
    const node = path.find((step) => isField(step) || isEditor(step)) ?? path[0]
    if (!node || !(isField(node) || takesText(node))) return
    if (!mayHaveTyped && takesText(node) && mayWrite(event) && !waived(node)) {
      mayHaveTyped = true
      // All the text on the page at the first key is the page's own. A password is never written down.
      for (const other of everything(doc)) if (takesText(other) && (other as Field).type !== 'password') given.set(other, textIn(other))
    }
    // An editor may cancel a paste or a drop and draw it itself. A field cannot.
    if (EDITS.includes(event.type) || (isEditor(node) && (event.type === 'paste' || event.type === 'drop'))) edited.add(node)
  }
  // On the window, so that this runs before React, which listens on the document.
  for (const type of FIRST_SIGNS) view.addEventListener(type, onSign, true)

  const isNew = (node: Element) => typedEarly || (mayHaveTyped && textIn(node) !== given.get(node))
  const unsure = (node: Element) => isNew(node) && !isClosed(node) && takesText(node) && textIn(node) !== ''

  return {
    present() {
      typedEarly ||= typedUnheard(view, heard)
      const page = everything(doc)
      if (page.some((node) => node.hasAttribute('data-hold-reload') && node.getAttribute('data-hold-reload') !== 'false')) return true
      return page.some((node) => ((edited.has(node) && holds(node)) || differs(node) || unsure(node)) && !waived(node))
    },
    stop() {
      for (const type of FIRST_SIGNS) view.removeEventListener(type, onSign, true)
    },
  }
}

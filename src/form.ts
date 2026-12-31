// For the form wrapper: which form an action was called for, and keeping React from emptying that form.
//
// React resets a form after every action that did not throw, and it may do so late, together with other forms. So each form
// has a hold of its own, which lasts until that one reset, whatever other forms do in the meantime.

export interface FormWatch {
  /** Call it where the action starts. Calling the result holds the next reset of that action's form. */
  formOf(ranFor: WeakSet<HTMLFormElement>): () => void
}

const isForm = (target: unknown): target is HTMLFormElement => target instanceof HTMLFormElement

export function watchForms(doc: Document): FormWatch {
  const held = new WeakSet<HTMLFormElement>()
  // Submitted, and no wrapped action has started for it yet: another action runs first and this one waits its turn. Weak,
  // so that a login form that has left the page is not kept.
  let waiting: WeakRef<HTMLFormElement>[] = []
  let last: WeakRef<HTMLFormElement> | null = null
  const stopWaiting = (form: HTMLFormElement) => (waiting = waiting.filter((ref) => ref.deref()?.isConnected && ref.deref() !== form))

  doc.addEventListener(
    'submit',
    ({ target }) => {
      if (!isForm(target)) return
      stopWaiting(target)
      last = new WeakRef(target)
      waiting.push(last)
    },
    true,
  )
  doc.addEventListener(
    'reset',
    (event) => {
      if (isForm(event.target) && held.delete(event.target)) event.preventDefault()
    },
    true,
  )

  return {
    formOf(ranFor) {
      // React starts an action inside the submit event, unless it has to wait for the one before it.
      const event = doc.defaultView?.event
      let forms: (HTMLFormElement | undefined)[]
      if (event?.type === 'submit' && isForm(event.target)) {
        forms = [event.target]
        ranFor.add(event.target)
        stopWaiting(event.target)
      } else {
        // An action that waited says nothing about its form. It is one of those this wrapper has run for before; if there
        // are several, all are held: a form that is not emptied once is better than text that is gone.
        forms = waiting.map((ref) => ref.deref()).filter((form) => form && ranFor.has(form))
        if (forms.length === 0) forms = [last?.deref()]
      }
      return () => forms.forEach((form) => form && held.add(form))
    },
  }
}

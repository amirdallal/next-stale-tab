import { watchScripts } from './check.js'
import { watchForms, type FormWatch } from './form.js'
import { pageBehind } from './link.js'
import { oneReload, withPageAge } from './once.js'
import { deciding, type Recovery } from './recovery.js'
import { watchText } from './text.js'

/** The name of the window event sent for every error that looked stale. Its `detail` is a `Decision`. */
export const STALE_TAB_EVENT = 'stale-tab'

type Tab = ReturnType<typeof deciding> & { forms: FormWatch }
let current: Tab | null = null

/** The one recovery of this tab. The first call starts it, and it lives as long as the page does. */
export function staleTab(): Recovery {
  return thisTab().recovery
}

/** The same, with what only the form wrapper needs. */
export function thisTab(): Tab {
  current ??= start()
  return current
}

function start(): Tab {
  const scripts = watchScripts(document)
  const text = watchText(document)
  const tab = deciding({
    online: () => navigator.onLine,
    check: scripts.check,
    hasText: text.present,
    once: withPageAge(oneReload(() => window.sessionStorage), performance),
    reload: () => window.location.reload(),
    report: (detail) => void window.dispatchEvent(new CustomEvent(STALE_TAB_EVENT, { detail })),
  })
  const { recovery } = tab

  window.addEventListener('error', (event) => void recovery.handle(event.error))
  window.addEventListener('unhandledrejection', (event) => void recovery.handle(event.reason))
  // While a message is up, the next link is a full page load: that is the way onto the new build.
  window.addEventListener(
    'click',
    (event) => {
      const held = recovery.status() === 'unsaved' || recovery.status() === 'stopped'
      const to = held ? pageBehind(event, window.location.href) : null
      if (!to) return
      event.preventDefault()
      event.stopPropagation()
      window.location.assign(to)
    },
    true,
  )

  return { ...tab, forms: watchForms(document) }
}

'use client'

import { useEffect, useSyncExternalStore, type ReactNode } from 'react'
import { staleTab, thisTab } from './browser.js'
import type { Status } from './recovery.js'

// Started as soon as this file loads, not at the first error: only then is text that was typed before it known.
if (typeof window !== 'undefined') staleTab()

const subscribe = (listener: () => void) => staleTab().subscribe(listener)
const useStatus = () => useSyncExternalStore<Status>(subscribe, () => staleTab().status(), () => null)

/**
 * Put this once in the root layout. It draws nothing until the tab is stale and may not be reloaded; then it draws
 * `children`, or a plain message if there are none.
 */
export function StaleTab({ children }: { children?: ReactNode }): ReactNode {
  const status = useStatus()
  if (status !== 'unsaved' && status !== 'stopped') return null
  return children ?? <PlainMessage status={status} />
}

function PlainMessage({ status }: { status: 'unsaved' | 'stopped' }) {
  return (
    <p role="status" data-stale-tab={status}>
      {status === 'unsaved'
        ? 'This page is from an older version. Copy your text, then reload. '
        : 'This page could not update itself. Reload to try again. '}
      <button type="button" onClick={() => window.location.reload()}>
        Reload
      </button>
    </p>
  )
}

/**
 * For `error.js` and `global-error.js`: React keeps an error that a boundary caught away from the window, so the
 * boundary has to hand it over. Returns the tab's status, so the boundary can draw something else while it reloads.
 * `global-error.js` replaces the root layout, so put a `<StaleTab />` in it too.
 */
export function useStaleTab(error?: unknown): Status {
  useEffect(() => {
    if (error) void staleTab().handle(error)
  }, [error])
  return useStatus()
}

type FormAction = (form: FormData) => void | Promise<void>
type StateAction<S> = (state: S, form: FormData) => S | Promise<S>

/**
 * Wraps a form's action, on its own or for `useActionState`. If the action fails because the build is gone, the form
 * stays, with its text, instead of an error screen. Any other error is thrown as before. For client components only.
 */
export function keepForm(action: FormAction): (form: FormData) => Promise<void>
export function keepForm<S>(action: StateAction<S>): (state: Awaited<S>, form: FormData) => Promise<Awaited<S>>
export function keepForm(action: (...args: any[]) => unknown): (...args: any[]) => Promise<any> {
  const ranFor = new WeakSet<HTMLFormElement>()
  return async (...args) => {
    const keepTheForm = thisTab().forms.formOf(ranFor)
    try {
      return await action(...args)
    } catch (error) {
      const decision = await thisTab().decide(error)
      // Soon after a reload any error that looks stale brings up the message. Only one from a build that is really gone is
      // swallowed here: the server said so itself, or the file check did.
      if (!decision || decision.outcome === 'ordinary' || decision.check?.gone === false) throw error
      keepTheForm()
      return args.length > 1 ? args[0] : undefined
    }
  }
}

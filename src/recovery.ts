import type { CheckResult } from './check.js'
import { classify, type StaleMatch } from './classify.js'
import type { OneReload } from './once.js'

/**
 * ordinary: not a stale build, the error stays the app's.
 * reloading: the build is gone and the tab is being reloaded.
 * unsaved: the build is gone, and text on the page holds the reload back.
 * stopped: the one reload is used up, or could not happen, so nothing more is tried.
 */
export type Outcome = 'ordinary' | 'reloading' | 'unsaved' | 'stopped'
export type Status = Exclude<Outcome, 'ordinary'> | null

export interface Decision extends StaleMatch {
  outcome: Outcome
  check: CheckResult | null
}
export interface Parts {
  online(): boolean
  check(): Promise<CheckResult>
  hasText(): boolean
  once: OneReload
  reload(): void
  /** Told about every error that looked stale, before a reload starts. Told again if the reload then may not happen. */
  report?(decision: Decision): void
}
export interface Recovery {
  handle(thrown: unknown): Promise<Outcome>
  status(): Status
  subscribe(listener: () => void): () => void
}

// A reload that has not taken the page away by now was refused, by the person or by the app's own leave prompt.
const RELOAD_WAIT_MS = 5000

export function createRecovery(parts: Parts): Recovery {
  return deciding(parts).recovery
}

/** The recovery, and for the form wrapper the whole decision about one error. Null: it did not look stale at all. */
export function deciding(parts: Parts): { recovery: Recovery; decide(thrown: unknown): Promise<Decision | null> } {
  let status: Status = null
  const listeners = new Set<() => void>()

  function become(next: Status) {
    status = next
    for (const listener of listeners) listener()
  }

  async function weigh(match: StaleMatch): Promise<Decision> {
    if (!parts.online()) return { ...match, outcome: 'ordinary', check: null }
    // For an unknown action the server has already answered: it does not have this tab's build.
    const check = match.kind === 'action' ? null : await parts.check()
    // After the one reload even a file check that finds nothing gone gets the message: the new build may be the broken one.
    if (parts.once.used()) return { ...match, outcome: 'stopped', check }
    if (check && !check.gone) return { ...match, outcome: 'ordinary', check }
    return { ...match, outcome: parts.hasText() ? 'unsaved' : 'reloading', check }
  }

  function settle(decision: Decision): Decision {
    parts.report?.(decision)
    if (decision.outcome === 'ordinary') return decision
    become(decision.outcome)
    if (decision.outcome !== 'reloading') return decision
    // The app has just been told, and may have put text back. This is the last look, and only now is the one reload spent.
    if (parts.hasText()) return settle({ ...decision, outcome: 'unsaved' })
    if (!parts.once.take()) return settle({ ...decision, outcome: 'stopped' })
    parts.reload()
    setTimeout(() => become('stopped'), RELOAD_WAIT_MS)
    return decision
  }

  async function decide(thrown: unknown): Promise<Decision | null> {
    const match = classify(thrown)
    if (!match) return null
    const underWay = (): Decision | null => (status === 'reloading' ? { ...match, outcome: status, check: null } : null)
    // Another failure may have started the reload before this one, or while this one was being checked.
    return underWay() ?? weigh(match).then((decision) => underWay() ?? settle(decision))
  }

  return {
    decide,
    recovery: {
      handle: async (thrown) => (await decide(thrown))?.outcome ?? 'ordinary',
      status: () => status,
      subscribe(listener) {
        listeners.add(listener)
        return () => void listeners.delete(listener)
      },
    },
  }
}

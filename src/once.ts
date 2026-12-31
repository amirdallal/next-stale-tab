const STAMP = 'next-stale-tab:reloaded-at'
const QUIET_MS = 10 * 60 * 1000

type Store = Pick<Storage, 'getItem' | 'setItem'>

/** One reload, then none for ten minutes in this tab. */
export interface OneReload {
  used(): boolean
  /** Takes the one reload. False means it may not happen, which includes a stamp that cannot be kept. */
  take(): boolean
}

export function oneReload(storage: () => Store, now: () => number = Date.now): OneReload {
  // For a reload that was refused: this page is still here, whatever the app then does to its storage.
  let taken = 0
  const recent = (at: number) => at > 0 && now() - at < QUIET_MS
  const stamped = () => recent(taken) || recent(Number(storage().getItem(STAMP) ?? 0))
  return {
    used() {
      try {
        return stamped()
      } catch {
        return false
      }
    },
    take() {
      try {
        // A stamp that cannot be read may be there: then there is no reload.
        if (stamped()) return false
        const stamp = String(now())
        storage().setItem(STAMP, stamp)
        if (storage().getItem(STAMP) !== stamp) return false
        taken = Number(stamp)
        return true
      } catch {
        return false
      }
    },
  }
}

/**
 * The second guard, for an app that clears its storage: the browser itself knows that this page was loaded by a reload, and
 * how long ago. Whose reload it was does not matter.
 */
export function withPageAge(once: OneReload, page: Pick<Performance, 'getEntriesByType' | 'now'>): OneReload {
  const justReloaded = () => (page.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'reload' && page.now() < QUIET_MS
  return {
    used: () => justReloaded() || once.used(),
    take: () => !justReloaded() && once.take(),
  }
}

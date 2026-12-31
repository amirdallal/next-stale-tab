// The releases, the clicks, and what a click prints when it worked (`works`) or worked on new code (`fresh`).
export const RELEASES = ['lazy-dynamic', 'lazy-import', 'action-only', 'server-action']

export const CELLS = [
  { id: 'A-click', path: '/desk', click: '#save-click', shows: '#status', works: 'Saved', fresh: { 'action-only': 'shelf B' } },
  { id: 'A-server-form', path: '/stamps', click: '#stamp-card', shows: '#stamped', works: 'Stamped', fresh: { 'server-action': 'shelf B' } },
  { id: 'B-dynamic', path: '/desk', click: '#open-printer', shows: '#slip', works: 'Slip printer', fresh: { 'lazy-dynamic': 'layout B' } },
  { id: 'B-import', path: '/desk', click: '#look-up-fine', shows: '#status', works: 'Fine table', fresh: { 'lazy-import': 'table B' } },
  // Reported apart: not part of the tripwire's verdict.
  { id: 'F-click', path: '/desk', click: '#renew-click', shows: '#status', works: 'Renewed', fresh: {}, extra: true },
]

// The click each release is meant to break. If it does not break, that release proved nothing in that place.
export const AIMED_AT = {
  'lazy-dynamic': 'B-dynamic',
  'lazy-import': 'B-import',
  'action-only': 'A-click',
  'server-action': 'A-server-form',
}

/** By the wording fixed before any result was seen (section 4 and amendment 1): what is not `seen` or `no-failure` is a miss. */
export function verdictAsFixed(run) {
  const word = verdict(run)
  return word === 'silent' || word === 'next-loaded' ? 'missed' : word
}

/** By the amended reading: section 4 and amendment 2, which was written after the first pass had been seen. */
export function verdict(run) {
  const failed = !run.first.worked || run.first.errorScreen !== false || run.matched.length > 0
  if (!failed && run.documents === 0) return 'no-failure'
  const quiet = run.matched.length === 0 && run.uncaught.length === 0 && run.first.errorScreen === false
  if (quiet && run.first.clicked && run.documents === 1 && run.second.worked && run.second.fresh) return 'next-loaded'
  if (quiet && run.first.clicked && run.documents === 0 && !run.second.worked) return 'silent'
  const recovered = run.matched.some((entry) => entry.outcome === 'reloading')
  return recovered && run.documents === 1 && run.second.worked && run.second.fresh ? 'seen' : 'missed'
}

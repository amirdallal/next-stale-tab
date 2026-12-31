// Every deploy case: what the person does, and what the library must do about it.
//
// reloaded:   one full page load, onto the new build. The text, if any, was already off the page when it happened.
// held:       no page load, the message is up, the text is still there, and the next link is a full page load.
// silent:     nothing is raised, the page stays old, the library does nothing. A stated limit, never counted as recovered.
// works:      nothing failed, so there was nothing to do.
// left alone: an error of the app's own, raised after the deploy. It stays the app's.
const N15T = 'n15-turbopack'

// What the person does, and what changed in the new build. What the server then answers depends on the configuration, so the
// tables take that from the rule that fired (`RAISED`), never from here.
const CLICKS = {
  'A-click': { what: 'a button calls an action the new build has moved', click: '#save-click', shows: '#status', works: 'Saved' },
  'A-form': { what: 'a form submits to an action the new build has moved', click: '#submit-note', shows: '#saved', works: 'Saved' },
  'F-click': { what: 'a button calls an action both builds have', click: '#renew-click', shows: '#status', works: 'Renewed' },
  'B-dynamic': { what: 'a `next/dynamic` component whose chunk is gone', click: '#open-printer', shows: '#slip', works: 'Slip printer' },
  'B-import': { what: 'an `import()` whose chunk is gone', click: '#look-up-fine', shows: '#status', works: 'Fine table' },
  'A-server-form': { what: 'a Server Component\'s form submits to an action, and only that action\'s file changed', path: '/stamps', release: 'server-action', fresh: 'shelf B', click: '#stamp-card', shows: '#stamped', works: 'Stamped' },
  'F-server-form': { what: 'a Server Component\'s form submits to an action both builds have', path: '/stamps', click: '#stamp-card', shows: '#stamped', works: 'Stamped' },
  'O10': { what: 'the app throws an error of its own that quotes Next.js\'s words, after the deploy', path: '/faults', click: '#O10', shows: '#error-screen', works: 'never', appError: 'on Sundays' },
}
const make = (id, more) => ({ id, path: '/desk', release: '2', draft: null, kinds: ['stock', 'library'], ...CLICKS[id.split('+')[0]], ...more })

/** What the library read, in words, by the rule that fired. */
export const RAISED = {
  'action-name': 'the server does not know the action',
  'chunk-name': 'a chunk did not load',
  'chunk-words': 'a chunk did not load',
  'mixed-turbopack': 'the new build ran the action, the old page cannot draw the answer',
  'mixed-webpack': 'the new build ran the action, the old page cannot draw the answer',
}

// With nothing set, every action id changes with every build, so F-click is an unknown action there.
const mixed = (rest) => ({ setup, config }) => (config === 'pinned' && setup === N15T ? 'silent' : rest(config))
const library = ['library']

export const CASES = [
  make('A-click', { expect: () => 'reloaded' }),
  make('A-form', { expect: () => 'reloaded' }),
  make('F-click', { expect: mixed(() => 'reloaded') }),
  make('B-dynamic', { expect: () => 'reloaded' }),
  make('B-import', { expect: () => 'reloaded' }),
  make('A-click+text', { draft: '#page-draft', expect: () => 'held' }),
  make('A-form+text', { draft: '#page-draft', expect: () => 'reloaded' }),
  make('F-click+text', { draft: '#page-draft', expect: mixed((config) => (config === 'plain' ? 'held' : 'reloaded')) }),
  make('B-dynamic+text', { draft: '#page-draft', expect: () => 'reloaded' }),
  make('B-import+text', { draft: '#page-draft', expect: () => 'held' }),
  make('A-form+no-error-js', { path: '/bare', expect: () => 'reloaded' }),
  make('B-dynamic+no-error-js', { path: '/bare', expect: () => 'reloaded' }),
  make('A-form+text+wrapped', { path: '/wrapped', draft: '#page-draft', kinds: library, expect: () => 'held' }),
  make('A-form+text+wrapped-plain', { path: '/wrapped-plain', draft: '#page-draft', kinds: library, expect: () => 'held' }),
  make('A-form+text+two-forms', { path: '/two-forms', draft: '#page-draft', failures: 2, kinds: library, expect: () => 'held' }),
  make('A-click+marked-unsaved', { path: '/marks', before: '#draw', kinds: library, expect: () => 'held' }),
  make('A-click+marked-saved', { path: '/marks', draft: '#search', waived: true, kinds: library, expect: () => 'reloaded' }),
  make('A-click+pre-filled', { path: '/record', kinds: library, expect: () => 'reloaded' }),
  make('A-click+pre-filled+unsure', { path: '/record', before: '#open-record', beforeType: '#find', kinds: library, expect: () => 'held' }),
  make('A-server-form', { expect: () => 'reloaded' }),
  // The text is in the root layout, which the error screen leaves alone. No loaded script needs to have changed, so only the
  // server's own "action not found" speaks here, and it must not beat the text.
  make('A-server-form+text', { draft: '#layout-draft', kinds: library, expect: () => 'held' }),
  // The action is known to both builds when they share a key, so the new build runs it. On one setup the page then stays old.
  make('F-server-form', { expect: mixed((config) => (config === 'plain' ? 'reloaded' : 'works')) }),
  make('O10+after-deploy', { kinds: library, expect: () => 'left alone' }),
]

# Tripwire protocol: can the check see a release that changes one file?

Written and committed on 2026-12-24, before any of these sites was built or run. A later change goes under
"Amendments", with the reason and what had been seen.

## 1. The question

After an error that looks like a stale build, the library asks the server for the script files this tab already
loaded. If at least one answers 404, the tab's build is gone. Every earlier test release also changed code shared
by the whole page, so some file was always gone. If a small release leaves every loaded file in place, the check
says "ordinary error" and the tab stays stuck. This run looks for that.

What the author expects, so it is on record: a bundler names files by their content, and the file that loads a lazy
file holds that lazy file's name, so the loading file should change name too. Nobody has run it.

## 2. Setups

`n16-turbopack` and `n16-webpack` on Next.js 16.5.3 (npm `latest`, read 2026-12-24), `n15-turbopack` and
`n15-webpack` on 15.5.31 (npm `backport`, read the same day). App Router, production builds, React 19.3.1, Node
22.21.0, Windows 11, Playwright 1.66.1 with its own Chromium.

Configurations:

- `plain`: nothing set.
- `pinned`: a different `deploymentId` per build, one shared `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY`.
- `keyed`: the shared key and no `deploymentId`. **Added because it is the hardest one.** In `plain` a new random key
  may rename every file that holds an action id, and in `pinned` the deployment id may be compiled into shared
  files. Either would let the check pass for a reason that has nothing to do with the changed file.

## 3. The releases and the clicks

Build 1 is `test/app/base` with the rough port. Each release is build 1 with **one file changed and nothing else**,
not even the release marker. Both builds are made at the same path.

| Release | The one file | Click it should break |
|---|---|---|
| `lazy-dynamic` | `components/slip-printer.js`, loaded by `next/dynamic` | `B-dynamic` |
| `lazy-import` | `components/fine-table.js`, loaded by `import()` in a handler | `B-import` |
| `action-only` | `lib/actions/save-note.js`: same path, one more parameter, so Next.js gives it a new id | `A-click` |

(The first two are the "lazy file" shape, once for each way to load one.)

`next start` serves build 1. One tab per click is opened on `/desk` and settles. The server is stopped, the release is
served on the same port from its own folder, and build 1's files are out of reach. Each tab clicks once, is watched
for 6 seconds, then clicks once more. Every click runs against every release: 3 releases, 3 clicks, 4 setups, 3
configurations, 3 runs each = 324 runs. `F-click` (an unchanged action that revalidates the page) runs beside them
and is reported apart, outside the verdict.

The port runs with the check always on, **for an unknown action as well**. No text is typed.

## 4. What counts

- **no failure**: the first click did its job, no error screen, no rule matched, the page was not reloaded. The
  release did not break this click. It counts neither way.
- **seen**: the check found at least one loaded script answering 404, there was exactly one full page load, and the
  second click did its job; where the release changed that click's file, it did it with the new code.
- **missed**: anything else. That includes a failure that raised no error, a failure whose check found nothing gone,
  and a reload that did not help.
- The click a release is meant to break must break in all three runs of a setup and configuration. Where it does not,
  that place is **not exercised**, and says nothing for the check.

Also recorded: which script files were asked for and which were gone; which files and action ids differ between
the builds on disk (`facts.mjs`).

## 5. Reading the result

- **Pass**: no run is `missed`, and every place is exercised. `plain` and `pinned` decide, as the ticket asks. A miss in
  `keyed` counts as a miss too: people do run that way.
- **Miss**: one cheap second signal may be tried, with no polling and no server change by the app, and with its own count
  of false reloads on the 13 ordinary errors. It has to give 0 misses and 0 false reloads.
- **Otherwise the build stops here** and the results are published as they are.

## Amendments

**1. 2026-12-24, before any browser run.** Seen so far: builds of some sites, and which script names differ between
them on Next.js 16. An advisor read the protocol and the harness and found these.

- **A fourth release, `server-action`.** Sections 2 and 3 only use an action that a client component imports, so its id is
  written into a script and a new id renames that script. An action that a **Server Component** hands to a form reaches the
  tab in the page data and is in no script. The release changes `lib/actions/stamp-card.js` alone (one more parameter,
  new id); the click is `A-server-form` on a new page, `/stamps`. **Expected: the check misses it**, because nothing the
  tab loaded has changed. It counts in the verdict like the others: 4 releases, 4 clicks, 576 runs, `F-click` apart.
- **The second signal, fixed now** in case the check misses only unknown actions: Next.js raises
  `UnrecognizedActionError` only when the server's answer to that very request carries its "action not found" header.
  That answer is the failed request's own status, needs no polling and no change by the app, and is taken as "the
  build is gone". It is tried only if the first run has a miss, as a full second run (`answer`), with the 13 ordinary
  errors run beside it. The rule for passing is section 5's: 0 misses and 0 false reloads.
- **`seen` is stricter**: the port itself must have decided to reload, not just any page load.
- **Waiting is on a condition, not a fixed pause**: up to 6 seconds for something to happen, then until React has taken
  over the reloaded page, then 1.5 seconds more. A slow machine cannot turn a recovery into a miss.
- **`twin`**: build 1 built again unchanged (`keyed` only), read on disk, to show what differs without any change.
- `experimental.cpus: 2` in the app, so a build does not start a process per core. All sites were rebuilt.
- Not covered: an action file that is renamed or moved, a parallel or intercepted route, a CSS-only release.

**2. 2026-12-24, after one full pass with the check alone.** Seen: all 576 + 144 runs, 129 and 34 of them "missed". That
pass is kept in `runs/first-pass/` with its own table. What the misses were, by the raw files:

- **51 real**: `A-server-form`, the expected case. The action is unknown and no loaded file is gone.
- **2 real, a hole in the check** (one `A-click`, one `F-click`, webpack): the port looked for script tags, and webpack
  removes its tags once they have loaded. A port that starts a moment late had 7 or 8 files to ask about, not 10, and
  the renamed one was not among them. The port now also reads the browser's resource list, and leaves out files that failed.
- **60 the harness**: twelve servers and 60 tabs at once stalled whole groups of tabs, so a click or its text came too
  late, on clicks the release had not even touched. Now the four setups run side by side and the configurations one
  after another; a click has 10 seconds and its text 1 second.
- **41 where Next.js loaded the page itself** after an action from the other build, raised no error, and the click then
  worked. Stock Next.js recovers these and there is nothing for a library to hear. New word: `next-loaded`.
- **9 silent**, all `n15-turbopack` `pinned` `A-server-form`: the known action runs, nothing is raised, the page stays
  old. The gate had already found this case and put it out of reach. New word: `silent`.

`next-loaded` and `silent` need a click that landed, no rule matched, no uncaught error and no error screen, so a failure
the port could have heard cannot hide in them. Both are counted on the first line of the results. **`silent` is not a
pass: it is a limit the library has to state.** `missed` keeps its meaning for everything else. All sites are rebuilt with
the corrected port, and both modes (`check`, `answer`) are run in full.

**3. 2026-12-24, after the pass was in.** The rough port is gone from the repository: the library, installed from its
packed file, now runs in its place, in the same releases, clicks and rules (`node run.mjs`, then `node results.mjs`).
`RESULTS-check.md`, `RESULTS-answer.md` and their raw runs are the port's and stay as they were. The port, `facts.mjs`
and `ordinary.mjs` are in the history at `41833e8`; the ordinary errors are now part of `test/matrix`.

**4. 2026-12-30, before the library is run again.** Two outside reviews pointed out that amendment 2 changed what counts as a
miss after results had been seen. The results now give both verdicts side by side: by the wording fixed before any result
(section 4 with amendment 1, where `silent` and `next-loaded` are misses), and by the amended reading. The second is never
called a pass of the first. The library's runs are made again, by the same releases, clicks and rules, because its file
check now asks only about scripts that ran.

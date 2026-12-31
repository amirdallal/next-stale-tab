# Protocol for the second matrix: after the outside review

Written and committed on 2026-12-30, before any browser was started on the changed library. The first matrix had no protocol
of its own. A later change goes under "Amendments", with the reason and what had been seen.

## 1. Why everything runs again

Two outside models reviewed commit `6e9c402`. The fixes change what counts as text, which scripts count as evidence, when a
second reload is refused and which errors are read as stale. So no earlier record says anything about this code. All records
in `runs/`, `runs-ci/` and `../tripwire/runs/library/` are deleted and made again.

Every record carries the library's commit, the digest of its packed file and the digest of its compiled code. A unit test
fails if a record's compiled code is not the code in the tree.

## 2. What runs

Next.js 16.5.3 and 15.5.31, each with Turbopack and webpack; `plain` and `pinned` as before; Node 22.21.0; Playwright 1.66.1
with its own browsers. Windows first: Chromium three times, WebKit once. Then `ubuntu-latest`: Chromium, Firefox and WebKit
once each. Stock Next.js in Chromium only. The tripwire's library runs (720, Chromium, Windows) by the rules in
`../tripwire/PROTOCOL.md`, because the file check changed.

| Suite | New in it |
|---|---|
| `library` | `A-form+text+two-forms`, `A-click+pre-filled`, `A-click+pre-filled+unsure`, `O10+after-deploy` |
| `once` | a third mode, `no-stamp`: the stamp is cleared before every load, as an app that clears its storage would do |
| `ordinary` | `O11`: the whole Next.js sentence as an app error; `O12`: the name `UnrecognizedActionError` with other words |
| `text` | the cases of section 4, and the known limits, each marked as one |
| `signals` | new: what each browser says about a reloaded page, about a click or key before load, and about a missing script |

## 3. What counts as a pass

The words are given by `judge.mjs`, which does not know what was expected.

- **reloaded**: one decision, to reload; no field or editor held the typed text at that moment (or the app had waived it);
  one full page load; old build before, new build after; no error screen, no message; the same click then works. The network
  shows the reason: a 404 or 409 answer to the action, or a 404 for a script, or a 200 that the old page could not draw.
- **held**: one decision for each failure, `unsaved`; no page load; the message; the typed text still there; the old build
  still running; then a link is a full page load, onto the new build.
- **silent**: no decision, no error, no message, the text kept, the old build, and every action answered 200. A limit.
- **works**: the same, and the click did its job with the new build's page. Counted apart: nothing had failed.
- **left alone**: the app's own error was raised, and there was no decision, no message and no page load.
- **once**, `guard` and `no-stamp`: exactly one reload, then the message. `control`, with both guards taken away, has to go
  wrong: five clicks and five reloads, or no message after the reload. A control is never counted as a recovery.
- **ordinary**: no reload and no message. `O8b`, `O9` and `O11` must have been asked about and cleared by the file check;
  `O4a` is offline and not asked about; every other error must not even be read as stale.
- **text**, **signals**: the answer in the table equals the one written in the code before the run.

Any other result is `wrong`, is printed under "Problems" and is not run again until it comes out right. A case that did
better in the first matrix is reported as worse.

## 4. The rule for text the library is unsure about

Decided by the owner on 2026-12-30: if the library cannot tell typed text from text the page put in a field, it holds.

- Text counts as the page's own only if the library knows nobody had typed yet: it was in the field before the person's
  first key in any text field, and it has not changed since.
- From that first key on, text that turns up in any other text field or editor holds the reload.
- If the person had clicked or typed anywhere before the library started, nothing in a field can be vouched for, for as long
  as that page is open.
- Read-only, disabled and invisible fields count like any other: apps lock or hide a form while it is being saved.
  `type="hidden"` never counts. Tick boxes, lists, sliders and colours count only if changed, not if unsure.
- `data-hold-reload="false"` on a field or around it takes it out of all of this. Keys in such a field do not count as typing.

| Case | Holds |
|---|---|
| Typed before the library starts, the default kept in step with it | yes |
| Filled by the page, nobody touched it before the start | no |
| Filled by the page, the person had clicked before the start | yes |
| The same, inside `data-hold-reload="false"` | no |
| Filled before the first key, typed text elsewhere is gone | no |
| Filled after the first key, typed text elsewhere is gone | yes |
| The same: read-only; disabled; not displayed; an editor | yes |
| The same: `type="hidden"`; after typing only in a waived field | no |
| Typed text drawn again in other letters (`abc` to `ABC`) | yes |
| A password drawn again; an editor drawn again; the 101st text drawn again | yes |
| A letter typed in a number field | yes |
| Text in an iframe; in a closed shadow root on a plain element | **no: a limit** |

## 5. What this will not show

Real Safari, phones, macOS, a CDN, a service worker, other Next.js versions, text put in without a key or a click before the
library starts, and an app that both clears its storage and sends the page on to another address on every load.

## Amendments

**1. 2026-12-30, after the first try of `signals` and `text` alone, Chromium and WebKit on Windows.** No Next.js run had been
made. Seen: `signals` 4 of 7 and 3 of 7, `text` 27 of 39 in both. Those records are not kept.

- **The harness touched the page.** Playwright's `evaluate`, `setContent` and `addScriptTag` count as a click by the person, so
  every page looked touched before the library started. The page now asks for itself, and the library starts from the page's
  own code. What each case expects has not changed.
- **WebKit gives no status for a script.** The library's rule had been: no status, no evidence. In WebKit that would have left
  almost nothing to ask about. The rule is now: where the browser has no such field, a script counts unless its error was
  seen. `signals` expects WebKit's own answer, and the row is marked. The hole this leaves, a script that failed before the
  library started, is in the README.
- **Firefox does not start on this PC** (`spawn UNKNOWN`). It was never part of the Windows runs.

**2. 2026-12-30, after a second try of the same two suites.** Still no Next.js run. Seen: `text` 39 of 39 in both, `signals` 7
of 7 in WebKit and 4 of 7 in Chromium: Chromium says "touched" for a page nobody has touched, if the page before it was.
So after any click, every later page with a filled field would have held.

- **"Before the start" is now read from the browser's own count of events** (`performance.eventCounts`), which starts at zero
  on every page. In section 4, "if the person had clicked or typed anywhere before the library started" becomes "if the
  person had **typed**": a click alone cannot put text in a field. A browser that does not count is asked whether the page was
  touched, as before; one that says neither is taken for a yes.
- The case "filled by the page, the person had clicked before the start" splits in two: a key holds, a click alone does not.
- `signals` checks the count, and records "touched" without expecting anything of it.

**3. 2026-12-30, after a third try of the same two suites.** Seen: all right but one: in WebKit "only a click before the start"
held, because WebKit counts a tick in a box as `input`. The library now goes by `keydown`, `beforeinput`,
`compositionstart` and `drop`. What the case expects has not changed.

**4. 2026-12-30, after an advisor read the diff, still before any Next.js run of the library.** A script from an asset host,
for which browsers give the status 0, counts like one in WebKit. A paste or drop into a paragraph of an editor counts as an
edit of that editor. The tripwire and the two small suites run first, because they are cheap and show whether the narrower
file check still sees small releases.

**5. 2026-12-30, after the whole Windows matrix (nothing wrong) and the first CI run.** Seen in CI: two results wrong, both in
WebKit on Linux. The library has not changed. The tests have, so the Windows matrix runs again too, and no record of the
first CI run is kept.

- **`F-click`, `pinned`, Next.js 16 with Turbopack: `wrong`.** The library had asked for its one reload and the browser had
  sent the request, but the answer was not there when the harness looked, so it saw the old page. The click after that
  worked on the new build. Holding the new page back on Windows gives the same record: for `F-click` at 1.8 seconds, for
  `A-click` and `B-import` at 3. The harness had two gaps. It stopped watching once the action had done its job, although
  the old page can still fail to draw the answer; now it always watches for 6 seconds, or until a page load or the message.
  And it did not wait for the new page itself; now it does, up to 15 seconds. A reload that never arrives is still `wrong`.
  The tripwire's harness has the same gaps and is left as it is: it ran on the Windows PC only, and it reads the library's
  decisions after its second click, so a late one still counts.
- **`signals`, "after a key nobody listens to": the count was 0.** WebKit adds a key to its count when it draws the next
  frame, on Windows too (32 of 32 tries), and 300 ms was not enough on a busy machine. The step now waits for the count. The
  answer it expects has not changed. A new step, "at the key itself", records the delay: 1 in Chromium, 0 in WebKit, not asked
  in Firefox. For the library this is a small limit, now in the README: a last key pressed in the moment before it starts.

**6. 2026-12-30, after the second CI run.** Seen in CI: one result wrong, in WebKit on Linux: `text`, "a rich text box typed in
before the start" did not hold. Amendment 5 was wrong to call this a small limit: three keys were missed, and a reload would
have lost them. So the library has changed, and everything runs again: Windows, the tripwire, CI. No earlier record is kept.

- **The library compares the browser's count with the keys it heard itself, and does so at every look**, not once at its
  start. A key that WebKit counts late is found by then. The limit is out of the README again.
- A new step, "typed at the very moment of the start". In WebKit the library of the second CI run fails it every time (3 of
  3); in Chromium it passes.
- The steps that type before the start now wait until the browser has counted a key before they look. In an app that wait
  is there already: the library looks for text only after an answer from the server.

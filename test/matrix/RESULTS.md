# Browser matrix

Written by `results.mjs` from the raw runs in `runs/` (a Windows PC) and `runs-ci/` (GitHub's `ubuntu-latest`). Do not edit by hand.
Rules, written before the runs: [PROTOCOL-2.md](PROTOCOL-2.md). **A case that is not in this file is not claimed.**

Every run is self-hosted: `next start` serves build 1, a tab opens, build 2 takes its place, the person acts. `plain` sets
nothing; `pinned` sets a `deploymentId` per build and one shared action key. The library is installed from its packed file.

| Browser | System | Recovered with one reload | Reload held, message shown | A second reload stopped by a guard | Ordinary errors, no reload | Text on the page seen, or rightly ignored | Broken, and the library does nothing | Controls: no guard, and it goes wrong | Nothing was broken |
|---|---|---|---|---|---|---|---|---|---|
| chromium 161.0.8219.4 | linux (CI) | 102 of 102 | 68 of 68 | 48 of 48 | 128 of 128 | 39 of 39 | 3 | 24 of 24 | 3 of 3 |
| firefox 162.0.1 | linux (CI) | 102 of 102 | 68 of 68 | 48 of 48 | 128 of 128 | 39 of 39 | 3 | 24 of 24 | 3 of 3 |
| webkit 27.2 | linux (CI) | 102 of 102 | 68 of 68 | 48 of 48 | 128 of 128 | 39 of 39 | 3 | 24 of 24 | 3 of 3 |
| chromium 161.0.8219.4 | win32 | 306 of 306 | 204 of 204 | 144 of 144 | 384 of 384 | 39 of 39 | 9 | 72 of 72 | 9 of 9 |
| webkit 27.2 | win32 | 102 of 102 | 68 of 68 | 48 of 48 | 128 of 128 | 39 of 39 | 3 | 24 of 24 | 3 of 3 |

"Recovered" and "held" count only cases where something had failed. A control is a run with both loop guards taken away: it
has to go wrong, or the guards prove nothing. Neither controls nor "nothing was broken" count as recoveries.

Problems: none

| Library commit | Compiled code (SHA-256) | Packed file (SHA-256) | Records |
|---|---|---|---|
| `4cce48b` | `5d6a6795cce4` | `f2914d795a5e` | `runs/` |
| `ace6bf3` | `5d6a6795cce4` | `8459a89c8e26` | `runs-ci/` |

Node v22.21.0.

## The cases

- `A-click`: a button calls an action the new build has moved
- `A-form`: a form submits to an action the new build has moved
- `F-click`: a button calls an action both builds have
- `B-dynamic`: a `next/dynamic` component whose chunk is gone
- `B-import`: an `import()` whose chunk is gone
- `A-click+text`: a button calls an action the new build has moved, with text typed
- `A-form+text`: a form submits to an action the new build has moved, with text typed
- `F-click+text`: a button calls an action both builds have, with text typed
- `B-dynamic+text`: a `next/dynamic` component whose chunk is gone, with text typed
- `B-import+text`: an `import()` whose chunk is gone, with text typed
- `A-form+no-error-js`: a form submits to an action the new build has moved
- `B-dynamic+no-error-js`: a `next/dynamic` component whose chunk is gone
- `A-form+text+wrapped`: a form submits to an action the new build has moved, with text typed
- `A-form+text+wrapped-plain`: a form submits to an action the new build has moved, with text typed
- `A-form+text+two-forms`: a form submits to an action the new build has moved, with text typed
- `A-click+marked-unsaved`: a button calls an action the new build has moved
- `A-click+marked-saved`: a button calls an action the new build has moved, with text typed
- `A-click+pre-filled`: a button calls an action the new build has moved
- `A-click+pre-filled+unsure`: a button calls an action the new build has moved
- `A-server-form`: a Server Component's form submits to an action, and only that action's file changed
- `A-server-form+text`: a Server Component's form submits to an action, and only that action's file changed, with text typed
- `F-server-form`: a Server Component's form submits to an action both builds have
- `O10+after-deploy`: the app throws an error of its own that quotes Next.js's words, after the deploy

"What failed" in the tables comes from the rule that fired in that run. With `plain`, every action gets a new id in every
build, so an action both builds have is unknown to the new one all the same.

`+wrapped` is a form whose action is wrapped with `keepForm` (`useActionState`, a field React controls); `+wrapped-plain` is a
plain form action with a field the browser holds; `+two-forms` is two wrapped forms that fail together. `+no-error-js` is a
page with no `error.js` beside it. `+marked-unsaved` and `+marked-saved` use `data-hold-reload`. `+pre-filled` is a page whose
field the app filled and nobody touched; `+pre-filled+unsure` is the same after the person typed in a box that is gone.

## Chromium on Windows, 3 runs of each

| Next.js | Bundler | Browser | Case | What failed | Stock Next.js | With the library | Date |
|---|---|---|---|---|---|---|---|
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `A-click` | the server does not know the action (`action-name`) | the click does nothing | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `A-form` | the server does not know the action (`action-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `F-click` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-turbopack`) | plain: the click does nothing; pinned: error screen | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `B-dynamic` | a chunk did not load (`chunk-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `B-import` | a chunk did not load (`chunk-name`) | the click does nothing | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `A-click+text` | the server does not know the action (`action-name`) | the click does nothing | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `A-form+text` | the server does not know the action (`action-name`) | error screen, text lost | one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `F-click+text` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-turbopack`) | plain: the click does nothing; pinned: error screen, text lost | plain: no reload, message shown, text kept, next link is a full load; pinned: one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `B-dynamic+text` | a chunk did not load (`chunk-name`) | error screen, text lost | one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `B-import+text` | a chunk did not load (`chunk-name`) | the click does nothing | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `A-form+no-error-js` | the server does not know the action (`action-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `B-dynamic+no-error-js` | a chunk did not load (`chunk-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `A-form+text+wrapped` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `A-form+text+wrapped-plain` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `A-form+text+two-forms` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `A-click+marked-unsaved` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `A-click+marked-saved` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `A-click+pre-filled` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `A-click+pre-filled+unsure` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `A-server-form` | the server does not know the action (`action-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `A-server-form+text` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `F-server-form` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | plain: error screen; pinned: works | plain: one reload, on the new build; pinned: works | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `O10+after-deploy` | nothing for the library | not run: library only | nothing done, the error stays the app's | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `A-click` | the server does not know the action (`action-name`) | the click does nothing | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `A-form` | the server does not know the action (`action-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `F-click` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-webpack`) | plain: the click does nothing; pinned: error screen | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `B-dynamic` | a chunk did not load (`chunk-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `B-import` | a chunk did not load (`chunk-name`) | the click does nothing | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `A-click+text` | the server does not know the action (`action-name`) | the click does nothing | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `A-form+text` | the server does not know the action (`action-name`) | error screen, text lost | one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `F-click+text` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-webpack`) | plain: the click does nothing; pinned: error screen, text lost | plain: no reload, message shown, text kept, next link is a full load; pinned: one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `B-dynamic+text` | a chunk did not load (`chunk-name`) | error screen, text lost | one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `B-import+text` | a chunk did not load (`chunk-name`) | the click does nothing | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `A-form+no-error-js` | the server does not know the action (`action-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `B-dynamic+no-error-js` | a chunk did not load (`chunk-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `A-form+text+wrapped` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `A-form+text+wrapped-plain` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `A-form+text+two-forms` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `A-click+marked-unsaved` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `A-click+marked-saved` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `A-click+pre-filled` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `A-click+pre-filled+unsure` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `A-server-form` | the server does not know the action (`action-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `A-server-form+text` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `F-server-form` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | plain: error screen; pinned: works | plain: one reload, on the new build; pinned: works | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `O10+after-deploy` | nothing for the library | not run: library only | nothing done, the error stays the app's | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `A-click` | the server does not know the action (`action-name`) | the click does nothing | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `A-form` | the server does not know the action (`action-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `F-click` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | plain: the click does nothing; pinned: the action ran, the page stays old | plain: one reload, on the new build; pinned: nothing raised, **nothing done** | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `B-dynamic` | a chunk did not load (`chunk-words`) | error screen | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `B-import` | a chunk did not load (`chunk-words`) | the click does nothing | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `A-click+text` | the server does not know the action (`action-name`) | the click does nothing | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `A-form+text` | the server does not know the action (`action-name`) | error screen, text lost | one reload, on the new build; the text was already gone | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `F-click+text` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | plain: the click does nothing; pinned: the action ran, the page stays old | plain: no reload, message shown, text kept, next link is a full load; pinned: nothing raised, **nothing done** | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `B-dynamic+text` | a chunk did not load (`chunk-words`) | error screen, text lost | one reload, on the new build; the text was already gone | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `B-import+text` | a chunk did not load (`chunk-words`) | the click does nothing | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `A-form+no-error-js` | the server does not know the action (`action-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `B-dynamic+no-error-js` | a chunk did not load (`chunk-words`) | error screen | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `A-form+text+wrapped` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `A-form+text+wrapped-plain` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `A-form+text+two-forms` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `A-click+marked-unsaved` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `A-click+marked-saved` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `A-click+pre-filled` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `A-click+pre-filled+unsure` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `A-server-form` | the server does not know the action (`action-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `A-server-form+text` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `F-server-form` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | plain: error screen; pinned: the click does nothing | plain: one reload, on the new build; pinned: nothing raised, **nothing done** | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `O10+after-deploy` | nothing for the library | not run: library only | nothing done, the error stays the app's | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `A-click` | the server does not know the action (`action-name`) | the click does nothing | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `A-form` | the server does not know the action (`action-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `F-click` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-webpack`) | plain: the click does nothing; pinned: error screen | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `B-dynamic` | a chunk did not load (`chunk-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `B-import` | a chunk did not load (`chunk-name`) | the click does nothing | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `A-click+text` | the server does not know the action (`action-name`) | the click does nothing | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `A-form+text` | the server does not know the action (`action-name`) | error screen, text lost | one reload, on the new build; the text was already gone | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `F-click+text` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-webpack`) | plain: the click does nothing; pinned: error screen, text lost | plain: no reload, message shown, text kept, next link is a full load; pinned: one reload, on the new build; the text was already gone | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `B-dynamic+text` | a chunk did not load (`chunk-name`) | error screen, text lost | one reload, on the new build; the text was already gone | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `B-import+text` | a chunk did not load (`chunk-name`) | the click does nothing | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `A-form+no-error-js` | the server does not know the action (`action-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `B-dynamic+no-error-js` | a chunk did not load (`chunk-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `A-form+text+wrapped` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `A-form+text+wrapped-plain` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `A-form+text+two-forms` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `A-click+marked-unsaved` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `A-click+marked-saved` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `A-click+pre-filled` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `A-click+pre-filled+unsure` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `A-server-form` | the server does not know the action (`action-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `A-server-form+text` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `F-server-form` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | plain: error screen; pinned: works | plain: one reload, on the new build; pinned: works | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `O10+after-deploy` | nothing for the library | not run: library only | nothing done, the error stays the app's | 2026-12-31 |

## Chromium on ubuntu-latest, one run of each

| Next.js | Bundler | Browser | Case | What failed | Stock Next.js | With the library | Date |
|---|---|---|---|---|---|---|---|
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `A-click` | the server does not know the action (`action-name`) | the click does nothing | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `A-form` | the server does not know the action (`action-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `F-click` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-turbopack`) | plain: the click does nothing; pinned: error screen | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `B-dynamic` | a chunk did not load (`chunk-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `B-import` | a chunk did not load (`chunk-name`) | the click does nothing | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `A-click+text` | the server does not know the action (`action-name`) | the click does nothing | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `A-form+text` | the server does not know the action (`action-name`) | error screen, text lost | one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `F-click+text` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-turbopack`) | plain: the click does nothing; pinned: error screen, text lost | plain: no reload, message shown, text kept, next link is a full load; pinned: one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `B-dynamic+text` | a chunk did not load (`chunk-name`) | error screen, text lost | one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `B-import+text` | a chunk did not load (`chunk-name`) | the click does nothing | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `A-form+no-error-js` | the server does not know the action (`action-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `B-dynamic+no-error-js` | a chunk did not load (`chunk-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `A-form+text+wrapped` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `A-form+text+wrapped-plain` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `A-form+text+two-forms` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `A-click+marked-unsaved` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `A-click+marked-saved` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `A-click+pre-filled` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `A-click+pre-filled+unsure` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `A-server-form` | the server does not know the action (`action-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `A-server-form+text` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `F-server-form` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | plain: error screen; pinned: works | plain: one reload, on the new build; pinned: works | 2026-12-31 |
| 16.5.3 | turbopack | chromium 161.0.8219.4 | `O10+after-deploy` | nothing for the library | not run: library only | nothing done, the error stays the app's | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `A-click` | the server does not know the action (`action-name`) | the click does nothing | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `A-form` | the server does not know the action (`action-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `F-click` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-webpack`) | plain: the click does nothing; pinned: error screen | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `B-dynamic` | a chunk did not load (`chunk-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `B-import` | a chunk did not load (`chunk-name`) | the click does nothing | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `A-click+text` | the server does not know the action (`action-name`) | the click does nothing | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `A-form+text` | the server does not know the action (`action-name`) | error screen, text lost | one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `F-click+text` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-webpack`) | plain: the click does nothing; pinned: error screen, text lost | plain: no reload, message shown, text kept, next link is a full load; pinned: one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `B-dynamic+text` | a chunk did not load (`chunk-name`) | error screen, text lost | one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `B-import+text` | a chunk did not load (`chunk-name`) | the click does nothing | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `A-form+no-error-js` | the server does not know the action (`action-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `B-dynamic+no-error-js` | a chunk did not load (`chunk-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `A-form+text+wrapped` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `A-form+text+wrapped-plain` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `A-form+text+two-forms` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `A-click+marked-unsaved` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `A-click+marked-saved` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `A-click+pre-filled` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `A-click+pre-filled+unsure` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `A-server-form` | the server does not know the action (`action-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `A-server-form+text` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `F-server-form` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | plain: error screen; pinned: works | plain: one reload, on the new build; pinned: works | 2026-12-31 |
| 16.5.3 | webpack | chromium 161.0.8219.4 | `O10+after-deploy` | nothing for the library | not run: library only | nothing done, the error stays the app's | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `A-click` | the server does not know the action (`action-name`) | the click does nothing | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `A-form` | the server does not know the action (`action-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `F-click` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | plain: the click does nothing; pinned: the action ran, the page stays old | plain: one reload, on the new build; pinned: nothing raised, **nothing done** | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `B-dynamic` | a chunk did not load (`chunk-words`) | error screen | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `B-import` | a chunk did not load (`chunk-words`) | the click does nothing | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `A-click+text` | the server does not know the action (`action-name`) | the click does nothing | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `A-form+text` | the server does not know the action (`action-name`) | error screen, text lost | one reload, on the new build; the text was already gone | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `F-click+text` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | plain: the click does nothing; pinned: the action ran, the page stays old | plain: no reload, message shown, text kept, next link is a full load; pinned: nothing raised, **nothing done** | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `B-dynamic+text` | a chunk did not load (`chunk-words`) | error screen, text lost | one reload, on the new build; the text was already gone | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `B-import+text` | a chunk did not load (`chunk-words`) | the click does nothing | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `A-form+no-error-js` | the server does not know the action (`action-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `B-dynamic+no-error-js` | a chunk did not load (`chunk-words`) | error screen | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `A-form+text+wrapped` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `A-form+text+wrapped-plain` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `A-form+text+two-forms` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `A-click+marked-unsaved` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `A-click+marked-saved` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `A-click+pre-filled` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `A-click+pre-filled+unsure` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `A-server-form` | the server does not know the action (`action-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `A-server-form+text` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `F-server-form` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | plain: error screen; pinned: the click does nothing | plain: one reload, on the new build; pinned: nothing raised, **nothing done** | 2026-12-31 |
| 15.5.31 | turbopack | chromium 161.0.8219.4 | `O10+after-deploy` | nothing for the library | not run: library only | nothing done, the error stays the app's | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `A-click` | the server does not know the action (`action-name`) | the click does nothing | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `A-form` | the server does not know the action (`action-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `F-click` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-webpack`) | plain: the click does nothing; pinned: error screen | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `B-dynamic` | a chunk did not load (`chunk-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `B-import` | a chunk did not load (`chunk-name`) | the click does nothing | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `A-click+text` | the server does not know the action (`action-name`) | the click does nothing | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `A-form+text` | the server does not know the action (`action-name`) | error screen, text lost | one reload, on the new build; the text was already gone | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `F-click+text` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-webpack`) | plain: the click does nothing; pinned: error screen, text lost | plain: no reload, message shown, text kept, next link is a full load; pinned: one reload, on the new build; the text was already gone | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `B-dynamic+text` | a chunk did not load (`chunk-name`) | error screen, text lost | one reload, on the new build; the text was already gone | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `B-import+text` | a chunk did not load (`chunk-name`) | the click does nothing | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `A-form+no-error-js` | the server does not know the action (`action-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `B-dynamic+no-error-js` | a chunk did not load (`chunk-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `A-form+text+wrapped` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `A-form+text+wrapped-plain` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `A-form+text+two-forms` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `A-click+marked-unsaved` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `A-click+marked-saved` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `A-click+pre-filled` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `A-click+pre-filled+unsure` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `A-server-form` | the server does not know the action (`action-name`) | error screen | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `A-server-form+text` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `F-server-form` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | plain: error screen; pinned: works | plain: one reload, on the new build; pinned: works | 2026-12-31 |
| 15.5.31 | webpack | chromium 161.0.8219.4 | `O10+after-deploy` | nothing for the library | not run: library only | nothing done, the error stays the app's | 2026-12-31 |

## Firefox on ubuntu-latest, one run of each

| Next.js | Bundler | Browser | Case | What failed | Stock Next.js | With the library | Date |
|---|---|---|---|---|---|---|---|
| 16.5.3 | turbopack | firefox 162.0.1 | `A-click` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | firefox 162.0.1 | `A-form` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | firefox 162.0.1 | `F-click` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-turbopack`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | firefox 162.0.1 | `B-dynamic` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | firefox 162.0.1 | `B-import` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | firefox 162.0.1 | `A-click+text` | the server does not know the action (`action-name`) | not run | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | firefox 162.0.1 | `A-form+text` | the server does not know the action (`action-name`) | not run | one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | turbopack | firefox 162.0.1 | `F-click+text` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-turbopack`) | not run | plain: no reload, message shown, text kept, next link is a full load; pinned: one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | turbopack | firefox 162.0.1 | `B-dynamic+text` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | turbopack | firefox 162.0.1 | `B-import+text` | a chunk did not load (`chunk-name`) | not run | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | firefox 162.0.1 | `A-form+no-error-js` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | firefox 162.0.1 | `B-dynamic+no-error-js` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | firefox 162.0.1 | `A-form+text+wrapped` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | firefox 162.0.1 | `A-form+text+wrapped-plain` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | firefox 162.0.1 | `A-form+text+two-forms` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | firefox 162.0.1 | `A-click+marked-unsaved` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | firefox 162.0.1 | `A-click+marked-saved` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | firefox 162.0.1 | `A-click+pre-filled` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | firefox 162.0.1 | `A-click+pre-filled+unsure` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | firefox 162.0.1 | `A-server-form` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | firefox 162.0.1 | `A-server-form+text` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | firefox 162.0.1 | `F-server-form` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | not run | plain: one reload, on the new build; pinned: works | 2026-12-31 |
| 16.5.3 | turbopack | firefox 162.0.1 | `O10+after-deploy` | nothing for the library | not run: library only | nothing done, the error stays the app's | 2026-12-31 |
| 16.5.3 | webpack | firefox 162.0.1 | `A-click` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | firefox 162.0.1 | `A-form` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | firefox 162.0.1 | `F-click` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-webpack`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | firefox 162.0.1 | `B-dynamic` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | firefox 162.0.1 | `B-import` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | firefox 162.0.1 | `A-click+text` | the server does not know the action (`action-name`) | not run | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | firefox 162.0.1 | `A-form+text` | the server does not know the action (`action-name`) | not run | one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | webpack | firefox 162.0.1 | `F-click+text` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-webpack`) | not run | plain: no reload, message shown, text kept, next link is a full load; pinned: one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | webpack | firefox 162.0.1 | `B-dynamic+text` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | webpack | firefox 162.0.1 | `B-import+text` | a chunk did not load (`chunk-name`) | not run | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | firefox 162.0.1 | `A-form+no-error-js` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | firefox 162.0.1 | `B-dynamic+no-error-js` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | firefox 162.0.1 | `A-form+text+wrapped` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | firefox 162.0.1 | `A-form+text+wrapped-plain` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | firefox 162.0.1 | `A-form+text+two-forms` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | firefox 162.0.1 | `A-click+marked-unsaved` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | firefox 162.0.1 | `A-click+marked-saved` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | firefox 162.0.1 | `A-click+pre-filled` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | firefox 162.0.1 | `A-click+pre-filled+unsure` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | firefox 162.0.1 | `A-server-form` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | firefox 162.0.1 | `A-server-form+text` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | firefox 162.0.1 | `F-server-form` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | not run | plain: one reload, on the new build; pinned: works | 2026-12-31 |
| 16.5.3 | webpack | firefox 162.0.1 | `O10+after-deploy` | nothing for the library | not run: library only | nothing done, the error stays the app's | 2026-12-31 |
| 15.5.31 | turbopack | firefox 162.0.1 | `A-click` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | firefox 162.0.1 | `A-form` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | firefox 162.0.1 | `F-click` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | not run | plain: one reload, on the new build; pinned: nothing raised, **nothing done** | 2026-12-31 |
| 15.5.31 | turbopack | firefox 162.0.1 | `B-dynamic` | a chunk did not load (`chunk-words`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | firefox 162.0.1 | `B-import` | a chunk did not load (`chunk-words`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | firefox 162.0.1 | `A-click+text` | the server does not know the action (`action-name`) | not run | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | firefox 162.0.1 | `A-form+text` | the server does not know the action (`action-name`) | not run | one reload, on the new build; the text was already gone | 2026-12-31 |
| 15.5.31 | turbopack | firefox 162.0.1 | `F-click+text` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | not run | plain: no reload, message shown, text kept, next link is a full load; pinned: nothing raised, **nothing done** | 2026-12-31 |
| 15.5.31 | turbopack | firefox 162.0.1 | `B-dynamic+text` | a chunk did not load (`chunk-words`) | not run | one reload, on the new build; the text was already gone | 2026-12-31 |
| 15.5.31 | turbopack | firefox 162.0.1 | `B-import+text` | a chunk did not load (`chunk-words`) | not run | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | firefox 162.0.1 | `A-form+no-error-js` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | firefox 162.0.1 | `B-dynamic+no-error-js` | a chunk did not load (`chunk-words`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | firefox 162.0.1 | `A-form+text+wrapped` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | firefox 162.0.1 | `A-form+text+wrapped-plain` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | firefox 162.0.1 | `A-form+text+two-forms` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | firefox 162.0.1 | `A-click+marked-unsaved` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | firefox 162.0.1 | `A-click+marked-saved` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | firefox 162.0.1 | `A-click+pre-filled` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | firefox 162.0.1 | `A-click+pre-filled+unsure` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | firefox 162.0.1 | `A-server-form` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | firefox 162.0.1 | `A-server-form+text` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | firefox 162.0.1 | `F-server-form` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | not run | plain: one reload, on the new build; pinned: nothing raised, **nothing done** | 2026-12-31 |
| 15.5.31 | turbopack | firefox 162.0.1 | `O10+after-deploy` | nothing for the library | not run: library only | nothing done, the error stays the app's | 2026-12-31 |
| 15.5.31 | webpack | firefox 162.0.1 | `A-click` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | firefox 162.0.1 | `A-form` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | firefox 162.0.1 | `F-click` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-webpack`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | firefox 162.0.1 | `B-dynamic` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | firefox 162.0.1 | `B-import` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | firefox 162.0.1 | `A-click+text` | the server does not know the action (`action-name`) | not run | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | firefox 162.0.1 | `A-form+text` | the server does not know the action (`action-name`) | not run | one reload, on the new build; the text was already gone | 2026-12-31 |
| 15.5.31 | webpack | firefox 162.0.1 | `F-click+text` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-webpack`) | not run | plain: no reload, message shown, text kept, next link is a full load; pinned: one reload, on the new build; the text was already gone | 2026-12-31 |
| 15.5.31 | webpack | firefox 162.0.1 | `B-dynamic+text` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build; the text was already gone | 2026-12-31 |
| 15.5.31 | webpack | firefox 162.0.1 | `B-import+text` | a chunk did not load (`chunk-name`) | not run | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | firefox 162.0.1 | `A-form+no-error-js` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | firefox 162.0.1 | `B-dynamic+no-error-js` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | firefox 162.0.1 | `A-form+text+wrapped` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | firefox 162.0.1 | `A-form+text+wrapped-plain` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | firefox 162.0.1 | `A-form+text+two-forms` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | firefox 162.0.1 | `A-click+marked-unsaved` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | firefox 162.0.1 | `A-click+marked-saved` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | firefox 162.0.1 | `A-click+pre-filled` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | firefox 162.0.1 | `A-click+pre-filled+unsure` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | firefox 162.0.1 | `A-server-form` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | firefox 162.0.1 | `A-server-form+text` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | firefox 162.0.1 | `F-server-form` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | not run | plain: one reload, on the new build; pinned: works | 2026-12-31 |
| 15.5.31 | webpack | firefox 162.0.1 | `O10+after-deploy` | nothing for the library | not run: library only | nothing done, the error stays the app's | 2026-12-31 |

## Webkit on Windows, one run of each

| Next.js | Bundler | Browser | Case | What failed | Stock Next.js | With the library | Date |
|---|---|---|---|---|---|---|---|
| 16.5.3 | turbopack | webkit 27.2 | `A-click` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `A-form` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `F-click` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-turbopack`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `B-dynamic` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `B-import` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `A-click+text` | the server does not know the action (`action-name`) | not run | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `A-form+text` | the server does not know the action (`action-name`) | not run | one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `F-click+text` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-turbopack`) | not run | plain: no reload, message shown, text kept, next link is a full load; pinned: one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `B-dynamic+text` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `B-import+text` | a chunk did not load (`chunk-name`) | not run | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `A-form+no-error-js` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `B-dynamic+no-error-js` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `A-form+text+wrapped` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `A-form+text+wrapped-plain` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `A-form+text+two-forms` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `A-click+marked-unsaved` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `A-click+marked-saved` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `A-click+pre-filled` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `A-click+pre-filled+unsure` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `A-server-form` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `A-server-form+text` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `F-server-form` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | not run | plain: one reload, on the new build; pinned: works | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `O10+after-deploy` | nothing for the library | not run: library only | nothing done, the error stays the app's | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `A-click` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `A-form` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `F-click` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-webpack`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `B-dynamic` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `B-import` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `A-click+text` | the server does not know the action (`action-name`) | not run | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `A-form+text` | the server does not know the action (`action-name`) | not run | one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `F-click+text` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-webpack`) | not run | plain: no reload, message shown, text kept, next link is a full load; pinned: one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `B-dynamic+text` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `B-import+text` | a chunk did not load (`chunk-name`) | not run | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `A-form+no-error-js` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `B-dynamic+no-error-js` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `A-form+text+wrapped` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `A-form+text+wrapped-plain` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `A-form+text+two-forms` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `A-click+marked-unsaved` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `A-click+marked-saved` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `A-click+pre-filled` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `A-click+pre-filled+unsure` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `A-server-form` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `A-server-form+text` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `F-server-form` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | not run | plain: one reload, on the new build; pinned: works | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `O10+after-deploy` | nothing for the library | not run: library only | nothing done, the error stays the app's | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `A-click` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `A-form` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `F-click` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | not run | plain: one reload, on the new build; pinned: nothing raised, **nothing done** | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `B-dynamic` | a chunk did not load (`chunk-words`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `B-import` | a chunk did not load (`chunk-words`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `A-click+text` | the server does not know the action (`action-name`) | not run | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `A-form+text` | the server does not know the action (`action-name`) | not run | one reload, on the new build; the text was already gone | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `F-click+text` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | not run | plain: no reload, message shown, text kept, next link is a full load; pinned: nothing raised, **nothing done** | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `B-dynamic+text` | a chunk did not load (`chunk-words`) | not run | one reload, on the new build; the text was already gone | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `B-import+text` | a chunk did not load (`chunk-words`) | not run | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `A-form+no-error-js` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `B-dynamic+no-error-js` | a chunk did not load (`chunk-words`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `A-form+text+wrapped` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `A-form+text+wrapped-plain` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `A-form+text+two-forms` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `A-click+marked-unsaved` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `A-click+marked-saved` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `A-click+pre-filled` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `A-click+pre-filled+unsure` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `A-server-form` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `A-server-form+text` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `F-server-form` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | not run | plain: one reload, on the new build; pinned: nothing raised, **nothing done** | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `O10+after-deploy` | nothing for the library | not run: library only | nothing done, the error stays the app's | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `A-click` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `A-form` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `F-click` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-webpack`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `B-dynamic` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `B-import` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `A-click+text` | the server does not know the action (`action-name`) | not run | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `A-form+text` | the server does not know the action (`action-name`) | not run | one reload, on the new build; the text was already gone | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `F-click+text` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-webpack`) | not run | plain: no reload, message shown, text kept, next link is a full load; pinned: one reload, on the new build; the text was already gone | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `B-dynamic+text` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build; the text was already gone | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `B-import+text` | a chunk did not load (`chunk-name`) | not run | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `A-form+no-error-js` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `B-dynamic+no-error-js` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `A-form+text+wrapped` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `A-form+text+wrapped-plain` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `A-form+text+two-forms` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `A-click+marked-unsaved` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `A-click+marked-saved` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `A-click+pre-filled` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `A-click+pre-filled+unsure` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `A-server-form` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `A-server-form+text` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `F-server-form` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | not run | plain: one reload, on the new build; pinned: works | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `O10+after-deploy` | nothing for the library | not run: library only | nothing done, the error stays the app's | 2026-12-31 |

## Webkit on ubuntu-latest, one run of each

| Next.js | Bundler | Browser | Case | What failed | Stock Next.js | With the library | Date |
|---|---|---|---|---|---|---|---|
| 16.5.3 | turbopack | webkit 27.2 | `A-click` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `A-form` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `F-click` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-turbopack`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `B-dynamic` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `B-import` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `A-click+text` | the server does not know the action (`action-name`) | not run | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `A-form+text` | the server does not know the action (`action-name`) | not run | one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `F-click+text` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-turbopack`) | not run | plain: no reload, message shown, text kept, next link is a full load; pinned: one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `B-dynamic+text` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `B-import+text` | a chunk did not load (`chunk-name`) | not run | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `A-form+no-error-js` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `B-dynamic+no-error-js` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `A-form+text+wrapped` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `A-form+text+wrapped-plain` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `A-form+text+two-forms` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `A-click+marked-unsaved` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `A-click+marked-saved` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `A-click+pre-filled` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `A-click+pre-filled+unsure` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `A-server-form` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `A-server-form+text` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `F-server-form` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | not run | plain: one reload, on the new build; pinned: works | 2026-12-31 |
| 16.5.3 | turbopack | webkit 27.2 | `O10+after-deploy` | nothing for the library | not run: library only | nothing done, the error stays the app's | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `A-click` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `A-form` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `F-click` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-webpack`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `B-dynamic` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `B-import` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `A-click+text` | the server does not know the action (`action-name`) | not run | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `A-form+text` | the server does not know the action (`action-name`) | not run | one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `F-click+text` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-webpack`) | not run | plain: no reload, message shown, text kept, next link is a full load; pinned: one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `B-dynamic+text` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build; the text was already gone | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `B-import+text` | a chunk did not load (`chunk-name`) | not run | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `A-form+no-error-js` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `B-dynamic+no-error-js` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `A-form+text+wrapped` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `A-form+text+wrapped-plain` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `A-form+text+two-forms` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `A-click+marked-unsaved` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `A-click+marked-saved` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `A-click+pre-filled` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `A-click+pre-filled+unsure` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `A-server-form` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `A-server-form+text` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `F-server-form` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | not run | plain: one reload, on the new build; pinned: works | 2026-12-31 |
| 16.5.3 | webpack | webkit 27.2 | `O10+after-deploy` | nothing for the library | not run: library only | nothing done, the error stays the app's | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `A-click` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `A-form` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `F-click` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | not run | plain: one reload, on the new build; pinned: nothing raised, **nothing done** | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `B-dynamic` | a chunk did not load (`chunk-words`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `B-import` | a chunk did not load (`chunk-words`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `A-click+text` | the server does not know the action (`action-name`) | not run | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `A-form+text` | the server does not know the action (`action-name`) | not run | one reload, on the new build; the text was already gone | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `F-click+text` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | not run | plain: no reload, message shown, text kept, next link is a full load; pinned: nothing raised, **nothing done** | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `B-dynamic+text` | a chunk did not load (`chunk-words`) | not run | one reload, on the new build; the text was already gone | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `B-import+text` | a chunk did not load (`chunk-words`) | not run | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `A-form+no-error-js` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `B-dynamic+no-error-js` | a chunk did not load (`chunk-words`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `A-form+text+wrapped` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `A-form+text+wrapped-plain` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `A-form+text+two-forms` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `A-click+marked-unsaved` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `A-click+marked-saved` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `A-click+pre-filled` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `A-click+pre-filled+unsure` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `A-server-form` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `A-server-form+text` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `F-server-form` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | not run | plain: one reload, on the new build; pinned: nothing raised, **nothing done** | 2026-12-31 |
| 15.5.31 | turbopack | webkit 27.2 | `O10+after-deploy` | nothing for the library | not run: library only | nothing done, the error stays the app's | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `A-click` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `A-form` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `F-click` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-webpack`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `B-dynamic` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `B-import` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `A-click+text` | the server does not know the action (`action-name`) | not run | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `A-form+text` | the server does not know the action (`action-name`) | not run | one reload, on the new build; the text was already gone | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `F-click+text` | plain: the server does not know the action (`action-name`); pinned: the new build ran the action, the old page cannot draw the answer (`mixed-webpack`) | not run | plain: no reload, message shown, text kept, next link is a full load; pinned: one reload, on the new build; the text was already gone | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `B-dynamic+text` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build; the text was already gone | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `B-import+text` | a chunk did not load (`chunk-name`) | not run | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `A-form+no-error-js` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `B-dynamic+no-error-js` | a chunk did not load (`chunk-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `A-form+text+wrapped` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `A-form+text+wrapped-plain` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `A-form+text+two-forms` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `A-click+marked-unsaved` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `A-click+marked-saved` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `A-click+pre-filled` | the server does not know the action (`action-name`) | not run: library only | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `A-click+pre-filled+unsure` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `A-server-form` | the server does not know the action (`action-name`) | not run | one reload, on the new build | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `A-server-form+text` | the server does not know the action (`action-name`) | not run: library only | no reload, message shown, text kept, next link is a full load | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `F-server-form` | plain: the server does not know the action (`action-name`); pinned: nothing for the library | not run | plain: one reload, on the new build; pinned: works | 2026-12-31 |
| 15.5.31 | webpack | webkit 27.2 | `O10+after-deploy` | nothing for the library | not run: library only | nothing done, the error stays the app's | 2026-12-31 |

## One reload, then stop

Build 2 is broken for a page that loads its lazy file by itself on every load. Two guards stop a second reload: a stamp in
`sessionStorage`, and the browser's own word that this page was loaded by a reload less than ten minutes ago. "Stamp cleared"
is an app that clears its storage on every load. The control takes both guards away, and has to behave worse.
`once+error-screen` is the same on a page with no `error.js`, where the failure takes the root layout away.
`once+two-builds` is the server's "action not found" answer when it is **wrong**: two builds run behind one address, the
tab's own build is still there, and the action fails every time. One reload is made for nothing, then the message.

For ten minutes after a reload, an ordinary error that reads like a missing chunk gets the message too. It gets no reload.

| Case | Both guards | Stamp cleared on every load | Control: no guard |
|---|---|---|---|
| `once` | 56 of 56: one reload, then the message | 56 of 56: one reload, then the message | 56 of 56: one reload, then no message at all |
| `once+error-screen` | 56 of 56: one reload, then the message | 56 of 56: one reload, then the message | 56 of 56: one reload, then no message at all |
| `once+two-builds` | 56 of 56: one reload, then the message | 56 of 56: one reload, then the message | 56 of 56: five clicks, five reloads |

## Ordinary errors: false reloads

| Id | Error | Read like a stale build, asked about | Reloads |
|---|---|---|---|
| `O1` | a component throws while rendering | 0 of 56 | 0 of 56 |
| `O2` | a rejected fetch nobody catches | 0 of 56 | 0 of 56 |
| `O3` | an existing Server Action throws | 0 of 56 | 0 of 56 |
| `O4a` | offline: a first import() | 56 of 56 | 0 of 56 |
| `O4b` | offline: a Server Action | 0 of 56 | 0 of 56 |
| `O5a` | app code throws "e[o] is not a function" | 0 of 56 | 0 of 56 |
| `O5b` | app code throws "Cannot read properties of undefined (reading 'call')" | 0 of 56 | 0 of 56 |
| `O6` | a third-party script fails to load | 0 of 56 | 0 of 56 |
| `O7` | a navigation is aborted by a second one | 0 of 56 | 0 of 56 |
| `O8a` | a browser import() of a file in no build | 0 of 56 | 0 of 56 |
| `O8b` | a lazy chunk missing on the server of the same build | 56 of 56 | 0 of 56 |
| `O9` | a chunk request dropped while the browser says it is online | 56 of 56 | 0 of 56 |
| `O10` | an app error that quotes "module factory is not available" | 0 of 56 | 0 of 56 |
| `O11` | an app error that is Next.js's whole "module factory is not available" sentence | 56 of 56 | 0 of 56 |
| `O12` | an app error with the name `UnrecognizedActionError` and words of its own | 0 of 56 | 0 of 56 |

These runs have no deploy, so every file is there and the check clears the look-alikes. They say nothing about the server's
own "action not found" answer: that one has its own tests, `A-server-form+text` and `once+two-builds`.

## Which text holds a reload

On a page with no framework, with the library's own text watcher. A limit is a case it is known to miss.

| On the page | Holds the reload | As expected |
|---|---|---|
| nothing touched | no | 5 of 5 |
| an input | yes | 5 of 5 |
| a textarea | yes | 5 of 5 |
| a password | yes | 5 of 5 |
| typed, then deleted | no | 5 of 5 |
| a field the server filled, edited | yes | 5 of 5 |
| a rich text box | yes | 5 of 5 |
| a rich editor that cancels the edit and draws it itself | yes | 5 of 5 |
| a ticked box | yes | 5 of 5 |
| a box ticked and unticked | no | 5 of 5 |
| a slider, moved | yes | 5 of 5 |
| a choice in a list | yes | 5 of 5 |
| a form that was reset | no | 5 of 5 |
| a field inside an open web component | yes | 5 of 5 |
| a field inside a closed web component | yes | 5 of 5 |
| a field the app says is not worth keeping | no | 5 of 5 |
| something the app marks as unsaved | yes | 5 of 5 |
| something the app marks as saved | no | 5 of 5 |
| text whose field was drawn again | yes | 5 of 5 |
| text whose field is gone | no | 5 of 5 |
| a letter in a number field | yes | 5 of 5 |
| typed before the start, the default kept in step | yes | 5 of 5 |
| a rich text box typed in before the start | yes | 5 of 5 |
| filled by the page, a key before the start | yes | 5 of 5 |
| the same, and the app says it is not worth keeping | no | 5 of 5 |
| filled by the page, only a click before the start | no | 5 of 5 |
| typed at the very moment of the start | yes | 5 of 5 |
| filled before the first key | no | 5 of 5 |
| filled after the first key | yes | 5 of 5 |
| filled after the first key, read-only | yes | 5 of 5 |
| filled after the first key, disabled | yes | 5 of 5 |
| filled after the first key, not displayed | yes | 5 of 5 |
| filled after the first key, type="hidden" | no | 5 of 5 |
| an editor filled after the first key | yes | 5 of 5 |
| filled after typing only where the app said it is not worth keeping | no | 5 of 5 |
| typed text drawn again in other letters | yes | 5 of 5 |
| a password drawn again | yes | 5 of 5 |
| an editor drawn again | yes | 5 of 5 |
| the 101st text drawn again | yes | 5 of 5 |
| text in an iframe | no, **a limit** | 5 of 5 |
| text in a closed shadow root on a plain element | no, **a limit** | 5 of 5 |

## What the browsers say

The signals the library decides by, asked of each browser on a plain page.

| When | The browser has to say | As expected |
|---|---|---|
| a page opened by its address | `{"type":"navigate","young":true,"typed":[0,0,0]}` | 5 of 5 |
| the script that is there and the one that is not | `{"scripts":{"/gone.js":404,"/there.js":200}}` | 3 of 3 |
| after a click | `{"type":"navigate","typed":[0,0,0]}` | 5 of 5 |
| after a key nobody listens to | `{"type":"navigate","typed":[1,1,1]}` | 5 of 5 |
| at the key itself | `{"atKey":1}` | 2 of 2 |
| after location.reload() | `{"type":"reload","young":true,"typed":[0,0,0]}` | 5 of 5 |
| after a key, then location.reload() | `{"type":"reload","young":true,"typed":[0,0,0]}` | 5 of 5 |
| after a reload, then a link | `{"type":"navigate","young":true,"typed":[0,0,0]}` | 5 of 5 |
| the script that is there and the one that is not (webkit) | `{"scripts":{"/gone.js":null,"/there.js":null}}` | 2 of 2 |
| at the key itself (webkit) | `{"atKey":0}` | 2 of 2 |

## Known limit: the library does nothing

- Next.js 15.5.31, turbopack, `pinned`: `F-click`
- Next.js 15.5.31, turbopack, `pinned`: `F-click+text`
- Next.js 15.5.31, turbopack, `pinned`: `F-server-form`

In these the action was sent, no request failed and nothing was raised, so the page stays old until the person reloads
it. They are listed in the tables above as "nothing done" and are never counted as recovered.

## Which rule matched where (Chromium)

| Rule | Kind | Setups |
|---|---|---|
| `action-name` | action | n15-turbopack, n15-webpack, n16-turbopack, n16-webpack |
| `chunk-name` | chunk | n15-webpack, n16-turbopack, n16-webpack |
| `chunk-words` | chunk | n15-turbopack |
| `mixed-turbopack` | mixed | n16-turbopack |
| `mixed-webpack` | mixed | n15-webpack, n16-webpack |

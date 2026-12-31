# Tripwire: what came out

Run by the rules of [PROTOCOL.md](PROTOCOL.md). The rough port ran on 2026-12-24: [the check alone](RESULTS-check.md), [the
check plus the server's answer](RESULTS-answer.md). The library itself ran again on 2026-12-30, after the outside review
([table](RESULTS-library.md)). All tables are written by script from the raw runs.

**There are two verdicts, because the rules changed after results had been seen.** The wording fixed before any result
(section 4 with amendment 1) calls a run a miss if the failure raised no error, or if the library did not do the reload.
Amendment 2, written after the first pass, took two kinds of run out of the misses: `silent` (nothing raised, the page stays
old) and `next-loaded` (Next.js loaded the page by itself).

| 576 runs per mode, 4 setups, 3 configurations | Check alone (port) | With the second signal (port) | The library |
|---|---|---|---|
| **By the wording fixed before any result: missed** | **78** | **27** | **27** |
| of these, `A-click`, `B-dynamic`, `B-import` | 0 | 0 | 0 |
| **Verdict by that wording** | **not a pass** | **not a pass** | **not a pass** |
| By the amended reading: missed | 51 | 0 | 0 |
| taken out of the misses: `silent` (`n15-turbopack` `pinned` `A-server-form`) | 9 | 9 | 9 |
| taken out of the misses: `next-loaded` (Next.js 16, `keyed`, `A-server-form`) | 18 | 18 | 18 |
| False reloads on the 13 ordinary errors | not run | 0 of 312, see below | in [the matrix](../matrix/RESULTS.md) |

**By the wording fixed before any result, the tripwire is not a pass.** All 27 misses are on `A-server-form`, the click that
amendment 1 added. On the three clicks first asked for, nothing was missed. The amended reading says something narrower:
the library missed no failure that raised an error it could hear. It does not turn the first verdict into a pass.

- **A release that changes one lazy file, or one action file used by a client component, is always seen.** The loading
  file holds the changed file's name or the action's id, so it is renamed too. One loaded file gone out of 10 is enough.
- **An action that a Server Component hands to a form is not reliably seen by the check** (seen in 21 of 72 failures, when
  something else on the page had changed too). Its id is in the page data, in no script. With nothing configured, any release at all breaks such a form, because the ids change on every build.
- **The second signal fixes that.** Next.js raises `UnrecognizedActionError` only when the server's answer to that very
  request says it does not know the action (read in the published 16.5.3 and 15.5.31). The server has already answered.
- **The first pass found a hole in the check itself**: webpack removes its script tags after loading, so a watcher that
  starts late asked about too few files. It now reads the browser's resource list. Kept in `runs/first-pass/`. That fix and
  the lighter load on the test machine came in together, so these runs do not separate the two.

What this does not show:

- **The 0 of 312 is about the check, not the second signal.** None of the 13 ordinary errors raises an unknown action, so the
  second signal was never asked there. It can be wrong where two builds run behind one address (a rolling deploy, servers
  built without a shared key, old HTML from a cache). The server refuses such an action before running it, so the price is
  one reload, at most once in ten minutes.
- **One silent failure stays out of reach**: Next.js 15 with Turbopack and a `deploymentId`. The click sends
  the action, no request fails, the page stays old, nothing is raised (9 runs in each mode). The gate had found it before.
- In 18 more runs per mode Next.js 16 loaded the page by itself (shared key, no `deploymentId`). The library did nothing.
- Typed text together with the second signal: no text was typed in these runs. The library's own tests have to cover it.
- A host that answers something other than 404 for a file that is gone, or serves scripts from another domain.
- An action file that is renamed or moved, CSS-only releases, Linux, other browsers. The matrix covers some of these.

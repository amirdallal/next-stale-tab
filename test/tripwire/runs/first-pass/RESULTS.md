# Tripwire results: the script check alone

Written by `results.mjs` from `runs/`. Rules: [PROTOCOL.md](PROTOCOL.md). Run 2026-12-24,
chromium 161.0.8219.4, Node v22.21.0, Windows 11, Next.js 16.5.3 and 15.5.31.

**MISS**: 576 runs, 158 seen, 129 missed, 289 no failure.
Places not exercised: none.

"n of m gone" is how many of the scripts the tab had loaded answered 404. Three runs per cell.

| Setup | Config | Release | A-click | A-server-form | B-dynamic | B-import |
|---|---|---|---|---|---|---|
| `n16-turbopack` | plain | `lazy-dynamic` | seen 2, **missed** 1 (1 of 10 gone) | **missed** 3 | seen 2, **missed** 1 (1 of 10 gone) | **missed** 1, no failure 2 |
| `n16-turbopack` | plain | `lazy-import` | seen 3 (1 of 10 gone) | **missed** 3 | no failure 3 | seen 3 (1 of 10 gone) |
| `n16-turbopack` | plain | `action-only` | seen 3 (1 of 10 gone) | **missed** 3 | no failure 3 | no failure 3 |
| `n16-turbopack` | plain | `server-action` | seen 3 (1 of 10 gone) | **missed** 3 | no failure 3 | no failure 3 |
| `n16-turbopack` | pinned | `lazy-dynamic` | **missed** 1, no failure 2 | **missed** 1, no failure 2 | seen 2, **missed** 1 (1 of 10 gone) | **missed** 1, no failure 2 |
| `n16-turbopack` | pinned | `lazy-import` | **missed** 1, no failure 2 | **missed** 1, no failure 2 | **missed** 1, no failure 2 | seen 3 (1 of 10 gone) |
| `n16-turbopack` | pinned | `action-only` | seen 3 (1 of 10 gone) | no failure 3 | no failure 3 | no failure 3 |
| `n16-turbopack` | pinned | `server-action` | **missed** 1, no failure 2 | **missed** 3 | **missed** 1, no failure 2 | **missed** 1, no failure 2 |
| `n16-turbopack` | keyed | `lazy-dynamic` | **missed** 1, no failure 2 | **missed** 3 | seen 2, **missed** 1 (1 of 10 gone) | **missed** 1, no failure 2 |
| `n16-turbopack` | keyed | `lazy-import` | **missed** 1, no failure 2 | **missed** 3 | **missed** 1, no failure 2 | seen 3 (1 of 10 gone) |
| `n16-turbopack` | keyed | `action-only` | seen 3 (1 of 10 gone) | **missed** 3 | no failure 3 | no failure 3 |
| `n16-turbopack` | keyed | `server-action` | **missed** 1, no failure 2 | **missed** 3 | **missed** 1, no failure 2 | **missed** 1, no failure 2 |
| `n16-webpack` | plain | `lazy-dynamic` | seen 3 (1 to 2 of 5 to 10 gone) | seen 3 (1 of 6 gone) | seen 3 (1 to 2 of 5 to 10 gone) | no failure 3 |
| `n16-webpack` | plain | `lazy-import` | seen 3 (2 of 10 gone) | seen 3 (1 of 6 gone) | no failure 3 | seen 3 (2 of 9 to 10 gone) |
| `n16-webpack` | plain | `action-only` | seen 3 (1 of 10 gone) | **missed** 3 | **missed** 1, no failure 2 | **missed** 1, no failure 2 |
| `n16-webpack` | plain | `server-action` | seen 3 (1 of 10 gone) | **missed** 3 | no failure 3 | no failure 3 |
| `n16-webpack` | pinned | `lazy-dynamic` | **missed** 1, no failure 2 | **missed** 1, no failure 2 | seen 3 (2 of 6 to 10 gone) | **missed** 1, no failure 2 |
| `n16-webpack` | pinned | `lazy-import` | no failure 3 | no failure 3 | no failure 3 | seen 3 (2 of 10 gone) |
| `n16-webpack` | pinned | `action-only` | seen 3 (1 to 2 of 7 to 10 gone) | no failure 3 | no failure 3 | no failure 3 |
| `n16-webpack` | pinned | `server-action` | no failure 3 | seen 3 (1 of 6 gone) | no failure 3 | no failure 3 |
| `n16-webpack` | keyed | `lazy-dynamic` | no failure 3 | **missed** 3 | seen 3 (1 of 10 gone) | no failure 3 |
| `n16-webpack` | keyed | `lazy-import` | no failure 3 | **missed** 3 | no failure 3 | seen 3 (1 of 10 gone) |
| `n16-webpack` | keyed | `action-only` | seen 3 (1 of 9 to 10 gone) | **missed** 3 | **missed** 2, no failure 1 | **missed** 2, no failure 1 |
| `n16-webpack` | keyed | `server-action` | no failure 3 | **missed** 3 | no failure 3 | no failure 3 |
| `n15-turbopack` | plain | `lazy-dynamic` | seen 3 (1 of 12 gone) | **missed** 3 | seen 3 (1 of 12 gone) | no failure 3 |
| `n15-turbopack` | plain | `lazy-import` | seen 3 (1 of 12 gone) | **missed** 3 | **missed** 1, no failure 2 | seen 3 (1 of 12 gone) |
| `n15-turbopack` | plain | `action-only` | seen 3 (1 of 12 gone) | **missed** 3 | no failure 3 | no failure 3 |
| `n15-turbopack` | plain | `server-action` | seen 3 (1 of 12 gone) | **missed** 3 | no failure 3 | no failure 3 |
| `n15-turbopack` | pinned | `lazy-dynamic` | no failure 3 | **missed** 3 | seen 3 (4 of 12 gone) | no failure 3 |
| `n15-turbopack` | pinned | `lazy-import` | **missed** 1, no failure 2 | **missed** 3 | **missed** 1, no failure 2 | seen 2, **missed** 1 (4 of 12 gone) |
| `n15-turbopack` | pinned | `action-only` | seen 3 (4 of 12 gone) | **missed** 3 | no failure 3 | no failure 3 |
| `n15-turbopack` | pinned | `server-action` | no failure 3 | seen 3 (3 of 9 gone) | no failure 3 | no failure 3 |
| `n15-turbopack` | keyed | `lazy-dynamic` | no failure 3 | no failure 3 | seen 3 (1 of 12 gone) | no failure 3 |
| `n15-turbopack` | keyed | `lazy-import` | no failure 3 | no failure 3 | no failure 3 | seen 3 (1 of 12 gone) |
| `n15-turbopack` | keyed | `action-only` | seen 2, **missed** 1 (1 of 12 gone) | **missed** 1, no failure 2 | **missed** 1, no failure 2 | **missed** 1, no failure 2 |
| `n15-turbopack` | keyed | `server-action` | no failure 3 | **missed** 3 | no failure 3 | no failure 3 |
| `n15-webpack` | plain | `lazy-dynamic` | seen 3 (2 of 9 to 10 gone) | seen 3 (1 of 6 gone) | seen 3 (1 to 2 of 5 to 10 gone) | no failure 3 |
| `n15-webpack` | plain | `lazy-import` | seen 3 (1 to 2 of 6 to 10 gone) | seen 3 (1 of 5 to 6 gone) | **missed** 1, no failure 2 | seen 3 (2 of 10 gone) |
| `n15-webpack` | plain | `action-only` | seen 3 (1 of 10 gone) | **missed** 3 | no failure 3 | **missed** 1, no failure 2 |
| `n15-webpack` | plain | `server-action` | seen 3 (1 of 8 to 10 gone) | **missed** 3 | **missed** 1, no failure 2 | **missed** 1, no failure 2 |
| `n15-webpack` | pinned | `lazy-dynamic` | no failure 3 | no failure 3 | seen 3 (2 of 9 to 10 gone) | no failure 3 |
| `n15-webpack` | pinned | `lazy-import` | no failure 3 | no failure 3 | no failure 3 | seen 3 (2 of 10 gone) |
| `n15-webpack` | pinned | `action-only` | seen 3 (2 of 9 to 10 gone) | no failure 3 | no failure 3 | no failure 3 |
| `n15-webpack` | pinned | `server-action` | no failure 3 | seen 3 (1 of 6 gone) | no failure 3 | no failure 3 |
| `n15-webpack` | keyed | `lazy-dynamic` | no failure 3 | no failure 3 | seen 3 (1 of 10 gone) | no failure 3 |
| `n15-webpack` | keyed | `lazy-import` | **missed** 2, no failure 1 | **missed** 2, no failure 1 | **missed** 1, no failure 2 | seen 3 (1 of 6 to 10 gone) |
| `n15-webpack` | keyed | `action-only` | seen 2, **missed** 1 (1 of 10 gone) | **missed** 1, no failure 2 | **missed** 1, no failure 2 | **missed** 1, no failure 2 |
| `n15-webpack` | keyed | `server-action` | no failure 3 | **missed** 3 | no failure 3 | no failure 3 |

## Beside the verdict: `F-click`, an unchanged action that revalidates the page

34 missed of 144.

| Setup | Config | Release | F-click |
|---|---|---|---|
| `n16-turbopack` | plain | `lazy-dynamic` | seen 2, **missed** 1 (1 of 10 gone) |
| `n16-turbopack` | plain | `lazy-import` | seen 3 (1 of 10 gone) |
| `n16-turbopack` | plain | `action-only` | seen 3 (1 of 10 gone) |
| `n16-turbopack` | plain | `server-action` | seen 3 (1 of 10 gone) |
| `n16-turbopack` | pinned | `lazy-dynamic` | **missed** 1, no failure 2 |
| `n16-turbopack` | pinned | `lazy-import` | **missed** 1, no failure 2 |
| `n16-turbopack` | pinned | `action-only` | no failure 3 |
| `n16-turbopack` | pinned | `server-action` | **missed** 1, no failure 2 |
| `n16-turbopack` | keyed | `lazy-dynamic` | **missed** 3 |
| `n16-turbopack` | keyed | `lazy-import` | **missed** 3 |
| `n16-turbopack` | keyed | `action-only` | **missed** 3 |
| `n16-turbopack` | keyed | `server-action` | **missed** 3 |
| `n16-webpack` | plain | `lazy-dynamic` | seen 3 (2 of 9 to 10 gone) |
| `n16-webpack` | plain | `lazy-import` | seen 3 (2 of 10 gone) |
| `n16-webpack` | plain | `action-only` | seen 3 (1 of 10 gone) |
| `n16-webpack` | plain | `server-action` | seen 3 (1 of 10 gone) |
| `n16-webpack` | pinned | `lazy-dynamic` | **missed** 1, no failure 2 |
| `n16-webpack` | pinned | `lazy-import` | no failure 3 |
| `n16-webpack` | pinned | `action-only` | seen 3 (2 of 10 gone) |
| `n16-webpack` | pinned | `server-action` | no failure 3 |
| `n16-webpack` | keyed | `lazy-dynamic` | **missed** 3 |
| `n16-webpack` | keyed | `lazy-import` | **missed** 3 |
| `n16-webpack` | keyed | `action-only` | **missed** 3 |
| `n16-webpack` | keyed | `server-action` | **missed** 3 |
| `n15-turbopack` | plain | `lazy-dynamic` | seen 3 (1 of 12 gone) |
| `n15-turbopack` | plain | `lazy-import` | seen 3 (1 of 12 gone) |
| `n15-turbopack` | plain | `action-only` | seen 3 (1 of 12 gone) |
| `n15-turbopack` | plain | `server-action` | seen 3 (1 of 12 gone) |
| `n15-turbopack` | pinned | `lazy-dynamic` | no failure 3 |
| `n15-turbopack` | pinned | `lazy-import` | **missed** 1, no failure 2 |
| `n15-turbopack` | pinned | `action-only` | no failure 3 |
| `n15-turbopack` | pinned | `server-action` | no failure 3 |
| `n15-turbopack` | keyed | `lazy-dynamic` | no failure 3 |
| `n15-turbopack` | keyed | `lazy-import` | no failure 3 |
| `n15-turbopack` | keyed | `action-only` | **missed** 1, no failure 2 |
| `n15-turbopack` | keyed | `server-action` | no failure 3 |
| `n15-webpack` | plain | `lazy-dynamic` | seen 3 (2 of 10 gone) |
| `n15-webpack` | plain | `lazy-import` | seen 3 (2 of 10 gone) |
| `n15-webpack` | plain | `action-only` | seen 3 (1 of 10 gone) |
| `n15-webpack` | plain | `server-action` | seen 3 (1 of 10 gone) |
| `n15-webpack` | pinned | `lazy-dynamic` | no failure 3 |
| `n15-webpack` | pinned | `lazy-import` | no failure 3 |
| `n15-webpack` | pinned | `action-only` | seen 3 (2 of 10 gone) |
| `n15-webpack` | pinned | `server-action` | no failure 3 |
| `n15-webpack` | keyed | `lazy-dynamic` | no failure 3 |
| `n15-webpack` | keyed | `lazy-import` | **missed** 2, no failure 1 |
| `n15-webpack` | keyed | `action-only` | seen 2, **missed** 1 (1 of 10 gone) |
| `n15-webpack` | keyed | `server-action` | no failure 3 |

## Rules that matched

- `action/name`: n15-turbopack, n15-webpack, n16-turbopack, n16-webpack
- `action/not-found`: n15-turbopack, n15-webpack, n16-turbopack, n16-webpack
- `chunk/name`: n15-webpack, n16-turbopack, n16-webpack
- `chunk/turbopack-15`: n15-turbopack, n16-turbopack
- `factory/webpack-index`: n15-webpack, n16-webpack

## What differs on disk

Script files of build 1 that the release no longer has, and which action ids stayed the same. `twin` is build 1
built again with no change at all.

| Setup | Config | Release | Files gone | Ids unchanged |
|---|---|---|---|---|
| `n16-turbopack` | plain | `lazy-dynamic` | 3 of 18 | none |
| `n16-turbopack` | plain | `lazy-import` | 4 of 18 | none |
| `n16-turbopack` | plain | `action-only` | 2 of 18 | none |
| `n16-turbopack` | plain | `server-action` | 2 of 18 | none |
| `n16-turbopack` | pinned | `lazy-dynamic` | 2 of 18 | saveNote, renewLoan, stampCard |
| `n16-turbopack` | pinned | `lazy-import` | 4 of 18 | saveNote, renewLoan, stampCard |
| `n16-turbopack` | pinned | `action-only` | 1 of 18 | renewLoan, stampCard |
| `n16-turbopack` | pinned | `server-action` | 0 of 18 | saveNote, renewLoan |
| `n16-turbopack` | keyed | `lazy-dynamic` | 2 of 18 | saveNote, renewLoan, stampCard |
| `n16-turbopack` | keyed | `lazy-import` | 4 of 18 | saveNote, renewLoan, stampCard |
| `n16-turbopack` | keyed | `action-only` | 1 of 18 | renewLoan, stampCard |
| `n16-turbopack` | keyed | `server-action` | 0 of 18 | saveNote, renewLoan |
| `n16-turbopack` | keyed | `twin` | 0 of 18 | saveNote, renewLoan, stampCard |
| `n16-webpack` | plain | `lazy-dynamic` | 5 of 30 | none |
| `n16-webpack` | plain | `lazy-import` | 5 of 30 | none |
| `n16-webpack` | plain | `action-only` | 3 of 30 | none |
| `n16-webpack` | plain | `server-action` | 3 of 30 | none |
| `n16-webpack` | pinned | `lazy-dynamic` | 4 of 30 | saveNote, renewLoan, stampCard |
| `n16-webpack` | pinned | `lazy-import` | 4 of 30 | saveNote, renewLoan, stampCard |
| `n16-webpack` | pinned | `action-only` | 4 of 30 | renewLoan, stampCard |
| `n16-webpack` | pinned | `server-action` | 2 of 30 | saveNote, renewLoan |
| `n16-webpack` | keyed | `lazy-dynamic` | 2 of 30 | saveNote, renewLoan, stampCard |
| `n16-webpack` | keyed | `lazy-import` | 2 of 30 | saveNote, renewLoan, stampCard |
| `n16-webpack` | keyed | `action-only` | 2 of 30 | renewLoan, stampCard |
| `n16-webpack` | keyed | `server-action` | 0 of 30 | saveNote, renewLoan |
| `n16-webpack` | keyed | `twin` | 0 of 30 | saveNote, renewLoan, stampCard |
| `n15-turbopack` | plain | `lazy-dynamic` | 3 of 28 | none |
| `n15-turbopack` | plain | `lazy-import` | 4 of 28 | none |
| `n15-turbopack` | plain | `action-only` | 2 of 28 | none |
| `n15-turbopack` | plain | `server-action` | 2 of 28 | none |
| `n15-turbopack` | pinned | `lazy-dynamic` | 10 of 28 | saveNote, renewLoan, stampCard |
| `n15-turbopack` | pinned | `lazy-import` | 12 of 28 | saveNote, renewLoan, stampCard |
| `n15-turbopack` | pinned | `action-only` | 9 of 28 | renewLoan, stampCard |
| `n15-turbopack` | pinned | `server-action` | 9 of 28 | saveNote, renewLoan |
| `n15-turbopack` | keyed | `lazy-dynamic` | 2 of 28 | saveNote, renewLoan, stampCard |
| `n15-turbopack` | keyed | `lazy-import` | 4 of 28 | saveNote, renewLoan, stampCard |
| `n15-turbopack` | keyed | `action-only` | 1 of 28 | renewLoan, stampCard |
| `n15-turbopack` | keyed | `server-action` | 0 of 28 | saveNote, renewLoan |
| `n15-turbopack` | keyed | `twin` | 0 of 28 | saveNote, renewLoan, stampCard |
| `n15-webpack` | plain | `lazy-dynamic` | 5 of 27 | none |
| `n15-webpack` | plain | `lazy-import` | 5 of 27 | none |
| `n15-webpack` | plain | `action-only` | 3 of 27 | none |
| `n15-webpack` | plain | `server-action` | 3 of 27 | none |
| `n15-webpack` | pinned | `lazy-dynamic` | 4 of 27 | saveNote, renewLoan, stampCard |
| `n15-webpack` | pinned | `lazy-import` | 4 of 27 | saveNote, renewLoan, stampCard |
| `n15-webpack` | pinned | `action-only` | 4 of 27 | renewLoan, stampCard |
| `n15-webpack` | pinned | `server-action` | 2 of 27 | saveNote, renewLoan |
| `n15-webpack` | keyed | `lazy-dynamic` | 2 of 27 | saveNote, renewLoan, stampCard |
| `n15-webpack` | keyed | `lazy-import` | 2 of 27 | saveNote, renewLoan, stampCard |
| `n15-webpack` | keyed | `action-only` | 2 of 27 | renewLoan, stampCard |
| `n15-webpack` | keyed | `server-action` | 0 of 27 | saveNote, renewLoan |
| `n15-webpack` | keyed | `twin` | 0 of 27 | saveNote, renewLoan, stampCard |

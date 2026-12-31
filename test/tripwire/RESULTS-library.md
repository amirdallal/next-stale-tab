# Tripwire results: the library itself

Written by `results.mjs` from `runs/`. Rules: [PROTOCOL.md](PROTOCOL.md). Run 2026-12-31,
chromium 161.0.8219.4, Node v22.21.0, Windows 11, Next.js 16.5.3 and 15.5.31.

Library commit `4cce48b`, compiled code `5d6a6795cce4`.

| 576 runs | Seen | Missed | No failure | Verdict |
|---|---|---|---|---|
| By the wording fixed before any result | 216 | **27** | 333 | **NOT A PASS** |
| By the amended reading, written after the first pass was seen | 216 | **0** | 333 | nothing missed that the library could have heard |

The two differ by 18 runs where Next.js loaded the page itself and 9 silent ones (no error raised, page stays old: n15-turbopack pinned A-server-form).
The amended reading does not turn the first line into a pass. Places not exercised: none.

"n of m gone" is how many of the scripts the tab had loaded answered 404. Three runs per cell.

| Setup | Config | Release | A-click | A-server-form | B-dynamic | B-import |
|---|---|---|---|---|---|---|
| `n16-turbopack` | plain | `lazy-dynamic` | seen 3 | seen 3 | seen 3 (1 of 11 gone) | no failure 3 |
| `n16-turbopack` | plain | `lazy-import` | seen 3 | seen 3 | no failure 3 | seen 3 (1 of 11 gone) |
| `n16-turbopack` | plain | `action-only` | seen 3 | seen 3 | no failure 3 | no failure 3 |
| `n16-turbopack` | plain | `server-action` | seen 3 | seen 3 | no failure 3 | no failure 3 |
| `n16-turbopack` | pinned | `lazy-dynamic` | no failure 3 | no failure 3 | seen 3 (1 of 11 gone) | no failure 3 |
| `n16-turbopack` | pinned | `lazy-import` | no failure 3 | no failure 3 | no failure 3 | seen 3 (1 of 11 gone) |
| `n16-turbopack` | pinned | `action-only` | seen 3 | no failure 3 | no failure 3 | no failure 3 |
| `n16-turbopack` | pinned | `server-action` | no failure 3 | seen 3 | no failure 3 | no failure 3 |
| `n16-turbopack` | keyed | `lazy-dynamic` | no failure 3 | Next reloaded 3 | seen 3 (1 of 11 gone) | no failure 3 |
| `n16-turbopack` | keyed | `lazy-import` | no failure 3 | Next reloaded 3 | no failure 3 | seen 3 (1 of 11 gone) |
| `n16-turbopack` | keyed | `action-only` | seen 3 | Next reloaded 3 | no failure 3 | no failure 3 |
| `n16-turbopack` | keyed | `server-action` | no failure 3 | seen 3 | no failure 3 | no failure 3 |
| `n16-webpack` | plain | `lazy-dynamic` | seen 3 | seen 3 | seen 3 (2 of 11 gone) | no failure 3 |
| `n16-webpack` | plain | `lazy-import` | seen 3 | seen 3 | no failure 3 | seen 3 (2 of 11 gone) |
| `n16-webpack` | plain | `action-only` | seen 3 | seen 3 | no failure 3 | no failure 3 |
| `n16-webpack` | plain | `server-action` | seen 3 | seen 3 | no failure 3 | no failure 3 |
| `n16-webpack` | pinned | `lazy-dynamic` | no failure 3 | no failure 3 | seen 3 (2 of 11 gone) | no failure 3 |
| `n16-webpack` | pinned | `lazy-import` | no failure 3 | no failure 3 | no failure 3 | seen 3 (2 of 11 gone) |
| `n16-webpack` | pinned | `action-only` | seen 3 | no failure 3 | no failure 3 | no failure 3 |
| `n16-webpack` | pinned | `server-action` | no failure 3 | seen 3 | no failure 3 | no failure 3 |
| `n16-webpack` | keyed | `lazy-dynamic` | no failure 3 | Next reloaded 3 | seen 3 (1 of 11 gone) | no failure 3 |
| `n16-webpack` | keyed | `lazy-import` | no failure 3 | Next reloaded 3 | no failure 3 | seen 3 (1 of 11 gone) |
| `n16-webpack` | keyed | `action-only` | seen 3 | Next reloaded 3 | no failure 3 | no failure 3 |
| `n16-webpack` | keyed | `server-action` | no failure 3 | seen 3 | no failure 3 | no failure 3 |
| `n15-turbopack` | plain | `lazy-dynamic` | seen 3 | seen 3 | seen 3 (1 of 13 gone) | no failure 3 |
| `n15-turbopack` | plain | `lazy-import` | seen 3 | seen 3 | no failure 3 | seen 3 (1 of 13 gone) |
| `n15-turbopack` | plain | `action-only` | seen 3 | seen 3 | no failure 3 | no failure 3 |
| `n15-turbopack` | plain | `server-action` | seen 3 | seen 3 | no failure 3 | no failure 3 |
| `n15-turbopack` | pinned | `lazy-dynamic` | no failure 3 | silent 3 | seen 3 (4 of 13 gone) | no failure 3 |
| `n15-turbopack` | pinned | `lazy-import` | no failure 3 | silent 3 | no failure 3 | seen 3 (4 of 13 gone) |
| `n15-turbopack` | pinned | `action-only` | seen 3 | silent 3 | no failure 3 | no failure 3 |
| `n15-turbopack` | pinned | `server-action` | no failure 3 | seen 3 | no failure 3 | no failure 3 |
| `n15-turbopack` | keyed | `lazy-dynamic` | no failure 3 | no failure 3 | seen 3 (1 of 13 gone) | no failure 3 |
| `n15-turbopack` | keyed | `lazy-import` | no failure 3 | no failure 3 | no failure 3 | seen 3 (1 of 13 gone) |
| `n15-turbopack` | keyed | `action-only` | seen 3 | no failure 3 | no failure 3 | no failure 3 |
| `n15-turbopack` | keyed | `server-action` | no failure 3 | seen 3 | no failure 3 | no failure 3 |
| `n15-webpack` | plain | `lazy-dynamic` | seen 3 | seen 3 | seen 3 (2 of 11 gone) | no failure 3 |
| `n15-webpack` | plain | `lazy-import` | seen 3 | seen 3 | no failure 3 | seen 3 (2 of 11 gone) |
| `n15-webpack` | plain | `action-only` | seen 3 | seen 3 | no failure 3 | no failure 3 |
| `n15-webpack` | plain | `server-action` | seen 3 | seen 3 | no failure 3 | no failure 3 |
| `n15-webpack` | pinned | `lazy-dynamic` | no failure 3 | no failure 3 | seen 3 (2 of 11 gone) | no failure 3 |
| `n15-webpack` | pinned | `lazy-import` | no failure 3 | no failure 3 | no failure 3 | seen 3 (2 of 11 gone) |
| `n15-webpack` | pinned | `action-only` | seen 3 | no failure 3 | no failure 3 | no failure 3 |
| `n15-webpack` | pinned | `server-action` | no failure 3 | seen 3 | no failure 3 | no failure 3 |
| `n15-webpack` | keyed | `lazy-dynamic` | no failure 3 | no failure 3 | seen 3 (1 of 11 gone) | no failure 3 |
| `n15-webpack` | keyed | `lazy-import` | no failure 3 | no failure 3 | no failure 3 | seen 3 (1 of 11 gone) |
| `n15-webpack` | keyed | `action-only` | seen 3 | no failure 3 | no failure 3 | no failure 3 |
| `n15-webpack` | keyed | `server-action` | no failure 3 | seen 3 | no failure 3 | no failure 3 |

## Beside the verdict: `F-click`, an unchanged action that revalidates the page

0 missed of 144.

| Setup | Config | Release | F-click |
|---|---|---|---|
| `n16-turbopack` | plain | `lazy-dynamic` | seen 3 |
| `n16-turbopack` | plain | `lazy-import` | seen 3 |
| `n16-turbopack` | plain | `action-only` | seen 3 |
| `n16-turbopack` | plain | `server-action` | seen 3 |
| `n16-turbopack` | pinned | `lazy-dynamic` | no failure 3 |
| `n16-turbopack` | pinned | `lazy-import` | no failure 3 |
| `n16-turbopack` | pinned | `action-only` | no failure 3 |
| `n16-turbopack` | pinned | `server-action` | no failure 3 |
| `n16-turbopack` | keyed | `lazy-dynamic` | Next reloaded 3 |
| `n16-turbopack` | keyed | `lazy-import` | Next reloaded 3 |
| `n16-turbopack` | keyed | `action-only` | Next reloaded 3 |
| `n16-turbopack` | keyed | `server-action` | Next reloaded 3 |
| `n16-webpack` | plain | `lazy-dynamic` | seen 3 |
| `n16-webpack` | plain | `lazy-import` | seen 3 |
| `n16-webpack` | plain | `action-only` | seen 3 |
| `n16-webpack` | plain | `server-action` | seen 3 |
| `n16-webpack` | pinned | `lazy-dynamic` | no failure 3 |
| `n16-webpack` | pinned | `lazy-import` | no failure 3 |
| `n16-webpack` | pinned | `action-only` | no failure 3 |
| `n16-webpack` | pinned | `server-action` | no failure 3 |
| `n16-webpack` | keyed | `lazy-dynamic` | Next reloaded 3 |
| `n16-webpack` | keyed | `lazy-import` | Next reloaded 3 |
| `n16-webpack` | keyed | `action-only` | Next reloaded 3 |
| `n16-webpack` | keyed | `server-action` | Next reloaded 3 |
| `n15-turbopack` | plain | `lazy-dynamic` | seen 3 |
| `n15-turbopack` | plain | `lazy-import` | seen 3 |
| `n15-turbopack` | plain | `action-only` | seen 3 |
| `n15-turbopack` | plain | `server-action` | seen 3 |
| `n15-turbopack` | pinned | `lazy-dynamic` | no failure 3 |
| `n15-turbopack` | pinned | `lazy-import` | no failure 3 |
| `n15-turbopack` | pinned | `action-only` | no failure 3 |
| `n15-turbopack` | pinned | `server-action` | no failure 3 |
| `n15-turbopack` | keyed | `lazy-dynamic` | no failure 3 |
| `n15-turbopack` | keyed | `lazy-import` | no failure 3 |
| `n15-turbopack` | keyed | `action-only` | no failure 3 |
| `n15-turbopack` | keyed | `server-action` | no failure 3 |
| `n15-webpack` | plain | `lazy-dynamic` | seen 3 |
| `n15-webpack` | plain | `lazy-import` | seen 3 |
| `n15-webpack` | plain | `action-only` | seen 3 |
| `n15-webpack` | plain | `server-action` | seen 3 |
| `n15-webpack` | pinned | `lazy-dynamic` | no failure 3 |
| `n15-webpack` | pinned | `lazy-import` | no failure 3 |
| `n15-webpack` | pinned | `action-only` | no failure 3 |
| `n15-webpack` | pinned | `server-action` | no failure 3 |
| `n15-webpack` | keyed | `lazy-dynamic` | no failure 3 |
| `n15-webpack` | keyed | `lazy-import` | no failure 3 |
| `n15-webpack` | keyed | `action-only` | no failure 3 |
| `n15-webpack` | keyed | `server-action` | no failure 3 |

## Rules that matched

- `action-name`: n15-turbopack, n15-webpack, n16-turbopack, n16-webpack
- `chunk-name`: n15-webpack, n16-turbopack, n16-webpack
- `chunk-words`: n15-turbopack

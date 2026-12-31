// Writes the version table into README.md, between the two marker comments, from the raw runs. Run it after a new run:
//   node test/matrix/readme-table.mjs
// test/unit/readme-table.test.mjs fails when the README and the runs disagree.
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { SETUPS, TEST } from '../harness/setups.mjs'
import { CASES } from './cases.mjs'
import { SUMMARY_HEAD, bodies, both, day, pick, sayLibrary, sayRaised, summaryRows } from './read.mjs'

export const README = path.resolve(TEST, '..', 'README.md')
const START = '<!-- version-table:start -->'
const END = '<!-- version-table:end -->'

const VARIANTS = {
  'text': 'with text typed',
  'no-error-js': 'on a page with no `error.js`',
  'text+wrapped': 'with text typed, the action wrapped with `keepForm`',
  'text+wrapped-plain': 'with text typed, a plain form wrapped with `keepForm`',
  'marked-unsaved': 'the page marked `data-hold-reload="true"`',
  'marked-saved': 'with text typed in a field marked `data-hold-reload="false"`',
  'text+two-forms': 'with text typed, two forms wrapped with `keepForm` failing together',
  'pre-filled': 'with a field the app filled and nobody touched',
  'pre-filled+unsure': 'with a field the app filled after the person had typed elsewhere',
  'after-deploy': '',
}
function label(test) {
  const [, ...rest] = test.id.split('+')
  const variant = rest.join('+')
  if (variant && !(variant in VARIANTS)) throw new Error(`no words for the case variant ${variant}`)
  return `\`${test.id}\`: ${test.what}${VARIANTS[variant] ? `, ${VARIANTS[variant]}` : ''}`
}
const titled = (browser) => browser.replace(/^chromium/, 'Chromium').replace(/^firefox/, 'Firefox').replace(/^webkit/, 'WebKit')
const unique = (list) => [...new Set(list)]

function rows(setup) {
  const library = bodies.filter((body) => body.suite === 'library' && body.setup === setup.id)
  // Stock Next.js was run in Chromium only.
  const stock = [...pick('stock', 'chromium', 'runs'), ...pick('stock', 'chromium', 'runs-ci')].filter((body) => body.setup === setup.id)
  return CASES.flatMap((test) => {
    const theirs = stock.flatMap((body) => body.runs).filter((run) => run.case === test.id)
    const without = !test.kinds.includes('stock') ? 'not run: library only' : theirs.length ? both(theirs, (run) => run.did) : 'not run'
    const answers = new Map()
    for (const body of library) {
      const mine = body.runs.filter((run) => run.case === test.id)
      if (!mine.length) continue
      const did = `${both(mine, sayRaised)} | ${without} | ${both(mine, sayLibrary)}`
      answers.set(did, [...(answers.get(did) ?? []), body])
    }
    // One row per case and setup. A second row only where a browser or a system behaved differently.
    return [...answers].map(([did, seen]) => {
      const where = unique(seen.map((body) => titled(body.browser))).sort()
      const systems = answers.size > 1 ? ` (${unique(seen.map((body) => (body.folder === 'runs' ? 'Windows' : 'Linux'))).join(', ')})` : ''
      return `| ${seen[0].next} | ${seen[0].bundler} | ${label(test)} | ${did} | ${where.join(', ')}${systems} | ${unique(seen.map(day)).join(', ')} |`
    })
  })
}

export function block() {
  const table = SETUPS.flatMap(rows)
  return `${START}
<!-- Written by test/matrix/readme-table.mjs from the raw runs. Do not edit by hand. -->

${SUMMARY_HEAD}
${summaryRows().map((row) => row.replace(/^\| (\w+)/, (_, name) => `| ${titled(name)}`)).join('\n')}

<details>
<summary>Every case, by Next.js version and bundler (${table.length} rows)</summary>

\`plain\` sets nothing. \`pinned\` sets a \`deploymentId\` per build and one shared action key. Where a row names only one
result, both gave it. "What failed" is what the library read in that run.

| Next.js | Bundler | Case | What failed | Stock Next.js (Chromium) | With the library | Browser | Date |
|---|---|---|---|---|---|---|---|
${table.join('\n')}

</details>

${END}`
}

/** The README with its table replaced. Throws if the markers are not there, once each and in order. */
export function apply(readme) {
  const from = readme.indexOf(START)
  const to = readme.indexOf(END)
  if (from < 0 || to < from || readme.indexOf(START, from + 1) >= 0 || readme.indexOf(END, to + 1) >= 0) throw new Error('README.md needs one pair of version-table markers')
  return readme.slice(0, from) + block() + readme.slice(to + END.length)
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) writeFileSync(README, apply(readFileSync(README, 'utf8')))

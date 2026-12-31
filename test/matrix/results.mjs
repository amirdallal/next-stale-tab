// Writes RESULTS.md from the raw runs. It never runs anything, and it exits 1 if a run went wrong or a rule was never seen.
import { writeFileSync } from 'node:fs'
import path from 'node:path'
import { RULES } from '../../dist/classify.js'
import { FAULTS } from '../harness/faults.mjs'
import { SETUPS } from '../harness/setups.mjs'
import { CASES } from './cases.mjs'
import { MODES, ONCE } from './once.mjs'
import { MATRIX, SUMMARY_HEAD, bodies, both, day, pick, sayLibrary, sayRaised, summaryRows } from './read.mjs'

const all = (suite) => bodies.filter((body) => body.suite === suite)
const unique = (list) => [...new Set(list)]
const problems = bodies.flatMap((body) => body.runs.filter((run) => !run.ok).map((run) => `${body.folder} ${body.suite} ${body.setup ?? ''} ${body.browser}: ${run.config ?? ''} ${run.case ?? run.what} ${run.did ?? ''}`))
const libraries = unique(bodies.map(({ library }) => `| \`${library.commit.slice(0, 7)}\`${library.edited ? ' **edited**' : ''} | \`${library.dist.slice(0, 12)}\` | \`${library.packed.slice(0, 12)}\``))
  .map((key) => `${key} | ${unique(bodies.filter(({ library }) => key.includes(library.commit.slice(0, 7)) && key.includes(library.packed.slice(0, 12))).map(({ folder }) => `\`${folder}/\``)).join(', ')} |`)

const rowsFor = (browser, folder) =>
  SETUPS.flatMap(({ id }) => {
    const library = pick('library', browser, folder).find((body) => body.setup === id)
    const stock = pick('stock', browser, folder).find((body) => body.setup === id)
    if (!library) return []
    return CASES.map((test) => {
      const mine = library.runs.filter((run) => run.case === test.id)
      const theirs = stock?.runs.filter((run) => run.case === test.id) ?? []
      const without = !test.kinds.includes('stock') ? 'not run: library only' : theirs.length ? both(theirs, (run) => run.did) : 'not run'
      return `| ${library.next} | ${library.bundler} | ${library.browser} | \`${test.id}\` | ${both(mine, sayRaised)} | ${without} | ${both(mine, sayLibrary)} | ${day(library)} |`
    })
  })
const HEAD = '| Next.js | Bundler | Browser | Case | What failed | Stock Next.js | With the library | Date |\n|---|---|---|---|---|---|---|---|'

const summary = summaryRows()
const chromium = pick('library', 'chromium')
const seen = Object.fromEntries(RULES.map((rule) => [rule.id, new Set()]))
for (const body of chromium) for (const run of body.runs) for (const { rule } of run.decisions) seen[rule].add(body.setup)
for (const rule of RULES)
  if ([...seen[rule.id]].sort().join() !== [...rule.seenOn].sort().join()) problems.push(`rule ${rule.id} says ${rule.seenOn.join(', ')} but was seen on ${[...seen[rule.id]].join(', ') || 'nothing'}`)

const faultRows = Object.entries(FAULTS).map(([id, what]) => {
  const runs = all('ordinary').flatMap((body) => body.runs).filter((run) => run.id === id)
  return `| \`${id}\` | ${what} | ${runs.filter((run) => run.decisions.length > 0).length} of ${runs.length} | ${runs.filter((run) => run.reloads > 0).length} of ${runs.length} |`
})
const silentRows = unique(all('library').flatMap((body) => body.runs.filter((run) => run.did === 'silent').map((run) => `- Next.js ${body.next}, ${body.bundler}, \`${run.config}\`: \`${run.case}\``)))
const others = unique(all('library').map((body) => `${body.browser.split(' ')[0]}|${body.folder}`)).filter((key) => key !== 'chromium|runs').sort()

const onceRow = (id) => {
  const runs = all('once').flatMap((body) => body.runs).filter((run) => run.case === id)
  const cells = Object.keys(MODES).map((mode) => {
    const list = runs.filter((run) => run.mode === mode)
    const words = mode !== 'control' ? 'one reload, then the message' : id === 'once+two-builds' ? 'five clicks, five reloads' : 'one reload, then no message at all'
    return `${list.filter((run) => run.ok).length} of ${list.length}: ${words}`
  })
  return `| \`${id}\` | ${cells.join(' | ')} |`
}
/** One row per step of a suite that needs no Next.js: what was expected, and in how many browsers it came out so. */
const stepRows = (suite, say) => {
  const runs = all(suite).flatMap((body) => body.runs)
  return unique(runs.map((run) => run.what)).map((what) => {
    const mine = runs.filter((run) => run.what === what)
    return `| ${what} | ${say(mine[0])} | ${mine.filter((run) => run.ok).length} of ${mine.length} |`
  })
}

const text = `# Browser matrix

Written by \`results.mjs\` from the raw runs in \`runs/\` (a Windows PC) and \`runs-ci/\` (GitHub's \`ubuntu-latest\`). Do not edit by hand.
Rules, written before the runs: [PROTOCOL-2.md](PROTOCOL-2.md). **A case that is not in this file is not claimed.**

Every run is self-hosted: \`next start\` serves build 1, a tab opens, build 2 takes its place, the person acts. \`plain\` sets
nothing; \`pinned\` sets a \`deploymentId\` per build and one shared action key. The library is installed from its packed file.

${SUMMARY_HEAD}
${summary.join('\n')}

"Recovered" and "held" count only cases where something had failed. A control is a run with both loop guards taken away: it
has to go wrong, or the guards prove nothing. Neither controls nor "nothing was broken" count as recoveries.

Problems: ${problems.length ? `\n${problems.map((line) => `- ${line}`).join('\n')}` : 'none'}

| Library commit | Compiled code (SHA-256) | Packed file (SHA-256) | Records |
|---|---|---|---|
${libraries.join('\n')}

Node ${unique(bodies.map((body) => body.node)).join(', ')}.

## The cases

${CASES.map((test) => `- \`${test.id}\`: ${test.what}${test.draft ? ', with text typed' : ''}`).join('\n')}

"What failed" in the tables comes from the rule that fired in that run. With \`plain\`, every action gets a new id in every
build, so an action both builds have is unknown to the new one all the same.

\`+wrapped\` is a form whose action is wrapped with \`keepForm\` (\`useActionState\`, a field React controls); \`+wrapped-plain\` is a
plain form action with a field the browser holds; \`+two-forms\` is two wrapped forms that fail together. \`+no-error-js\` is a
page with no \`error.js\` beside it. \`+marked-unsaved\` and \`+marked-saved\` use \`data-hold-reload\`. \`+pre-filled\` is a page whose
field the app filled and nobody touched; \`+pre-filled+unsure\` is the same after the person typed in a box that is gone.

## Chromium on Windows, ${Math.max(1, ...chromium.flatMap((body) => body.runs.map((run) => run.run)))} runs of each

${HEAD}
${rowsFor('chromium', 'runs').join('\n')}
${others.map((key) => {
  const [browser, folder] = key.split('|')
  return `\n## ${browser[0].toUpperCase()}${browser.slice(1)}${folder === 'runs-ci' ? ' on ubuntu-latest' : ' on Windows'}, one run of each\n\n${HEAD}\n${rowsFor(browser, folder).join('\n')}\n`
}).join('')}
## One reload, then stop

Build 2 is broken for a page that loads its lazy file by itself on every load. Two guards stop a second reload: a stamp in
\`sessionStorage\`, and the browser's own word that this page was loaded by a reload less than ten minutes ago. "Stamp cleared"
is an app that clears its storage on every load. The control takes both guards away, and has to behave worse.
\`once+error-screen\` is the same on a page with no \`error.js\`, where the failure takes the root layout away.
\`once+two-builds\` is the server's "action not found" answer when it is **wrong**: two builds run behind one address, the
tab's own build is still there, and the action fails every time. One reload is made for nothing, then the message.

For ten minutes after a reload, an ordinary error that reads like a missing chunk gets the message too. It gets no reload.

| Case | Both guards | Stamp cleared on every load | Control: no guard |
|---|---|---|---|
${[...ONCE.map(({ id }) => id), 'once+two-builds'].map(onceRow).join('\n')}

## Ordinary errors: false reloads

| Id | Error | Read like a stale build, asked about | Reloads |
|---|---|---|---|
${faultRows.join('\n')}

These runs have no deploy, so every file is there and the check clears the look-alikes. They say nothing about the server's
own "action not found" answer: that one has its own tests, \`A-server-form+text\` and \`once+two-builds\`.

## Which text holds a reload

On a page with no framework, with the library's own text watcher. A limit is a case it is known to miss.

| On the page | Holds the reload | As expected |
|---|---|---|
${stepRows('text', (run) => `${run.expected ? 'yes' : 'no'}${run.limit ? ', **a limit**' : ''}`).join('\n')}

## What the browsers say

The signals the library decides by, asked of each browser on a plain page.

| When | The browser has to say | As expected |
|---|---|---|
${stepRows('signals', (run) => `\`${JSON.stringify(run.expected)}\``).join('\n')}

## Known limit: the library does nothing

${silentRows.length ? silentRows.join('\n') : 'none seen'}

In these the action was sent, no request failed and nothing was raised, so the page stays old until the person reloads
it. They are listed in the tables above as "nothing done" and are never counted as recovered.

## Which rule matched where (Chromium)

| Rule | Kind | Setups |
|---|---|---|
${RULES.map((rule) => `| \`${rule.id}\` | ${rule.kind} | ${[...seen[rule.id]].sort().join(', ') || '**none**'} |`).join('\n')}
`
writeFileSync(path.join(MATRIX, 'RESULTS.md'), text)
console.log(summary.join('\n'))
if (problems.length) console.log(problems.join('\n'))
process.exit(problems.length ? 1 : 0)

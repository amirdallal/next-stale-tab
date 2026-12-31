// Reads runs/library/*.json and writes RESULTS-library.md by the rules of PROTOCOL.md section 4. Exits 1 on a miss.
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { SETUPS, TEST, TRIPWIRE_CONFIGS } from '../harness/setups.mjs'
import { AIMED_AT, CELLS, RELEASES, verdictAsFixed } from './cells.mjs'

const folder = path.join(TEST, 'tripwire', 'runs')
const read = (name) => JSON.parse(readFileSync(path.join(folder, `${name}.json`), 'utf8'))
const bodies = SETUPS.map((setup) => read(`library/${setup.id}`))
const runs = bodies.flatMap(({ setup, runs: list }) => list.map((run) => ({ setup, ...run })))
const extra = new Set(CELLS.filter((cell) => cell.extra).map((cell) => cell.id))
const main = runs.filter((run) => !extra.has(run.cell))
const count = (list, word) => list.filter((run) => run.verdict === word).length
const range = (list) => (list.length ? (Math.min(...list) === Math.max(...list) ? `${list[0]}` : `${Math.min(...list)} to ${Math.max(...list)}`) : '-')

const places = SETUPS.flatMap(({ id }) => TRIPWIRE_CONFIGS.map((config) => ({ setup: id, config })))
const inPlace = (list, { setup, config }) => list.filter((run) => run.setup === setup && run.config === config)
const unexercised = places.flatMap((place) =>
  RELEASES.filter((release) => {
    const aimed = inPlace(runs, place).filter((run) => run.release === release && run.cell === AIMED_AT[release])
    return aimed.length !== 3 || count(aimed, 'no-failure') > 0
  }).map((release) => `${place.setup} ${place.config} ${release}`),
)

const cellText = (list) => {
  const words = ['seen', 'missed', 'next-loaded', 'silent', 'no-failure'].filter((word) => count(list, word) > 0)
  const asked = list.filter((run) => run.verdict === 'seen').flatMap((run) => run.checks)
  const gone = asked.length ? ` (${range(asked.map((c) => c.missing))} of ${range(asked.map((c) => c.asked))} gone)` : ''
  return words.map((word) => `${word === 'missed' ? '**missed**' : word.replace('next-loaded', 'Next reloaded').replace('-', ' ')} ${count(list, word)}`).join(', ') + gone
}
const table = (cells) =>
  [
    `| Setup | Config | Release | ${cells.join(' | ')} |`,
    `|---|---|---|${cells.map(() => '---').join('|')}|`,
    ...places.flatMap((place) =>
      RELEASES.map((release) => {
        const row = inPlace(runs, place).filter((run) => run.release === release)
        const texts = cells.map((cell) => cellText(row.filter((run) => run.cell === cell)))
        return `| \`${place.setup}\` | ${place.config} | \`${release}\` | ${texts.join(' | ')} |`
      }),
    ),
  ].join('\n')

const rules = {}
for (const run of runs) for (const { rule } of run.matched) (rules[rule] ??= new Set()).add(run.setup)
const silentWhere = [...new Set(main.filter((run) => run.verdict === 'silent').map((run) => `${run.setup} ${run.config} ${run.cell}`))].join('; ') || 'none'
const pass = count(main, 'missed') === 0 && unexercised.length === 0
const missedAsFixed = main.filter((run) => verdictAsFixed(run) === 'missed').length
const { library } = bodies[0]
const text = `# Tripwire results: the library itself

Written by \`results.mjs\` from \`runs/\`. Rules: [PROTOCOL.md](PROTOCOL.md). Run ${bodies[0].date.slice(0, 10)},
${bodies[0].browser}, Node ${bodies[0].node}, Windows 11, Next.js ${[...new Set(bodies.map((b) => b.next))].join(' and ')}.

Library commit \`${library.commit.slice(0, 7)}\`, compiled code \`${library.dist.slice(0, 12)}\`.

| ${main.length} runs | Seen | Missed | No failure | Verdict |
|---|---|---|---|---|
| By the wording fixed before any result | ${count(main, 'seen')} | **${missedAsFixed}** | ${count(main, 'no-failure')} | **${missedAsFixed || unexercised.length ? 'NOT A PASS' : 'PASS'}** |
| By the amended reading, written after the first pass was seen | ${count(main, 'seen')} | **${count(main, 'missed')}** | ${count(main, 'no-failure')} | ${pass ? 'nothing missed that the library could have heard' : '**MISS**'} |

The two differ by ${count(main, 'next-loaded')} runs where Next.js loaded the page itself and ${count(main, 'silent')} silent ones (no error raised, page stays old: ${silentWhere}).
The amended reading does not turn the first line into a pass. Places not exercised: ${unexercised.length ? unexercised.join('; ') : 'none'}.

"n of m gone" is how many of the scripts the tab had loaded answered 404. Three runs per cell.

${table(CELLS.filter((cell) => !cell.extra).map((cell) => cell.id))}

## Beside the verdict: \`F-click\`, an unchanged action that revalidates the page

${count(runs.filter((run) => extra.has(run.cell)), 'missed')} missed of ${runs.filter((run) => extra.has(run.cell)).length}.

${table([...extra])}

## Rules that matched

${Object.entries(rules).sort().map(([id, setups]) => `- \`${id}\`: ${[...setups].sort().join(', ')}`).join('\n')}
`
writeFileSync(path.join(TEST, 'tripwire', 'RESULTS-library.md'), text)
console.log(text.split('\n').slice(7, 14).join('\n'))
process.exit(pass ? 0 : 1)

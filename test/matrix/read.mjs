// The raw runs, and how one is put into words. Shared by results.mjs and readme-table.mjs.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { TEST } from '../harness/setups.mjs'
import { CASES, RAISED } from './cases.mjs'

export const MATRIX = path.join(TEST, 'matrix')
const load = (folder) =>
  existsSync(path.join(MATRIX, folder))
    ? readdirSync(path.join(MATRIX, folder)).filter((file) => file.endsWith('.json')).map((file) => ({ folder, file, ...JSON.parse(readFileSync(path.join(MATRIX, folder, file), 'utf8')) }))
    : []
export const bodies = [...load('runs'), ...load('runs-ci')]
export const pick = (suite, browser, folder = 'runs') => bodies.filter((body) => body.suite === suite && body.browser.startsWith(browser) && body.folder === folder)

const LIBRARY = {
  reloaded: 'one reload, on the new build',
  held: 'no reload, message shown, text kept, next link is a full load',
  silent: 'nothing raised, **nothing done**',
  works: 'works',
  'left alone': 'nothing done, the error stays the app\'s',
  wrong: '**WRONG**',
}
const caseOf = (run) => CASES.find(({ id }) => id === run.case)
export function sayLibrary(run) {
  const test = caseOf(run)
  if (run.did === 'reloaded' && test.draft && !test.waived) return 'one reload, on the new build; the text was already gone'
  if (run.did === 'held' && !test.draft) return 'no reload, message shown, next link is a full load'
  return LIBRARY[run.did]
}
/** Why the library spoke up, from the rule that fired in that very run. */
export const sayRaised = (run) => [...new Set(run.decisions.map(({ rule }) => `${RAISED[rule]} (\`${rule}\`)`))].join(', ') || 'nothing for the library'
/** One phrase if both configurations agree, both if they do not. A mixed result inside one is printed as it is. */
export function both(runs, say) {
  const of = (config) => [...new Set(runs.filter((run) => run.config === config).map(say))].join(' / ')
  const [plain, pinned] = [of('plain'), of('pinned')]
  return plain === pinned ? plain : `plain: ${plain}; pinned: ${pinned}`
}
export const day = (body) => body.date.slice(0, 10)

const runsOf = (list) => list.flatMap((body) => body.runs.map((run) => ({ setup: body.setup, ...run })))
const passed = (runs) => (runs.length ? `${runs.filter((run) => run.ok).length} of ${runs.length}` : 'not run')
// Each deploy case is counted under what it had to do. Cases with nothing to recover have columns of their own.
const due = (runs, word) => runs.filter((run) => caseOf(run).expect(run) === word)
const COLUMNS = [
  ['Recovered with one reload', (of) => passed(due(of('library'), 'reloaded'))],
  ['Reload held, message shown', (of) => passed(due(of('library'), 'held'))],
  ['A second reload stopped by a guard', (of) => passed(of('once').filter((run) => run.mode !== 'control'))],
  ['Ordinary errors, no reload', (of) => passed([...of('ordinary'), ...due(of('library'), 'left alone')])],
  ['Text on the page seen, or rightly ignored', (of) => passed(of('text').filter((run) => !run.limit))],
  ['Broken, and the library does nothing', (of) => `${of('library').filter((run) => run.did === 'silent').length}`],
  ['Controls: no guard, and it goes wrong', (of) => passed(of('once').filter((run) => run.mode === 'control'))],
  ['Nothing was broken', (of) => passed(due(of('library'), 'works'))],
]
/** The first table of RESULTS.md: one row per browser and system. */
export function summaryRows() {
  const places = [...new Set(bodies.map((body) => `${body.folder}|${body.browser}|${body.os}`))].sort()
  return places.map((place) => {
    const [folder, browser, os] = place.split('|')
    const of = (suite) => runsOf(pick(suite, browser, folder))
    return `| ${browser} | ${os}${folder === 'runs-ci' ? ' (CI)' : ''} | ${COLUMNS.map(([, count]) => count(of)).join(' | ')} |`
  })
}
export const SUMMARY_HEAD = `| Browser | System | ${COLUMNS.map(([title]) => title).join(' | ')} |\n|---|---|${COLUMNS.map(() => '---').join('|')}|`

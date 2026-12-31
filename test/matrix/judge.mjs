// Turns a raw record into one word, by rules that do not know what was expected.
// test/unit/judge.test.mjs corrupts real records one field at a time: each has to come out as `wrong`.
import { LOOK_ALIKES } from '../harness/faults.mjs'
import { CASES } from './cases.mjs'
import { onceHolds } from './once.mjs'

/** Status codes of the Server Actions the click sent, in order. */
const actionAnswers = (seen) => seen.traffic.filter((line) => / action /.test(line)).map((line) => Number(line.split(' ')[0]))
const chunkGone = (seen) => seen.requests.some((entry) => entry.kind === 'script' && entry.status === 404)

/** What the network has to show for a rule to have fired for the right reason. */
function trafficFits(kind, seen) {
  const answers = actionAnswers(seen)
  if (kind === 'action') return [404, 409].includes(answers[0])
  if (kind === 'mixed') return answers[0] === 200
  return answers.length === 0 && chunkGone(seen)
}

/** What the library did. Anything that fits no word is `wrong`. */
export function libraryDid(run, test) {
  const { seen, decisions, clicked } = run
  if (!clicked || seen.unreadable) return 'wrong'
  // A case that types has to say where the text is now. No answer is not a good answer.
  if (Boolean(test.draft) !== Boolean(seen.draft)) return 'wrong'
  if (decisions.length === 0) return nothingDone(run, test)
  // One decision for each failure the case makes, all the same, and with their evidence.
  const [decision] = decisions
  if (decisions.length !== (test.failures ?? 1) || decisions.some(({ outcome }) => outcome !== decision.outcome)) return 'wrong'
  if (!trafficFits(decision.kind, seen)) return 'wrong'
  if (decision.kind !== 'action' && !decision.check?.gone) return 'wrong'
  if (decision.outcome === 'reloading' && wasReloaded(run, test, decision)) return 'reloaded'
  return decision.outcome === 'unsaved' && wasHeld(run, test) ? 'held' : 'wrong'
}

function wasReloaded(run, test, decision) {
  const { seen } = run
  // Text the app has waived is still there when the reload starts. Any other text must be gone by then.
  if (decision.typedIn.length > 0 !== Boolean(test.waived)) return false
  const onNew = test.fresh ? run.freshText : seen.clientRelease === '2' && seen.serverRelease === '2'
  return run.documentsAtEnd === 1 && onNew === true && seen.errorScreen === false && seen.message === null && run.again === true
}

function wasHeld(run, test) {
  const { seen, link } = run
  // Text in the root layout stays on the page although an error screen has replaced the page's own part.
  const screenOk = seen.errorScreen === false || test.draft === '#layout-draft'
  const textKept = !test.draft || seen.draft.kept === true
  const followed = Boolean(link?.clicked && link.fullLoad && link.path === '/shelves' && (test.release !== '2' || link.release === '2'))
  return screenOk && textKept && seen.documents === 0 && seen.message === 'unsaved' && seen.clientRelease === '1' && followed
}

function nothingDone(run, test) {
  const { seen, worked } = run
  if (seen.documents !== 0 || seen.errorScreen !== false || seen.message !== null || seen.clientRelease !== '1') return 'wrong'
  if (test.draft && seen.draft.kept !== true) return 'wrong'
  if (test.appError) return seen.uncaught.some(({ message }) => message.includes(test.appError)) ? 'left alone' : 'wrong'
  const answers = actionAnswers(seen)
  if (seen.uncaught.length > 0 || answers.length === 0 || answers.some((status) => status !== 200)) return 'wrong'
  if (seen.serverRelease === '2') return worked ? 'works' : 'wrong'
  return 'silent'
}

/** An ordinary error went right: no reload, no message, and the error was handled the way its kind has to be. */
export function ordinaryHolds(run) {
  const { id, decisions } = run
  const all = (test) => decisions.length > 0 && decisions.every((entry) => entry.outcome === 'ordinary' && test(entry.check))
  // The look-alikes must have been asked about and cleared, or the zero would only mean that nothing was thrown. A chunk that
  // fails offline is not asked about. No other error is even read as a stale build.
  const handled = LOOK_ALIKES.includes(id) ? all((check) => check?.missing === 0) : id === 'O4a' ? all((check) => check === null) : decisions.length === 0
  return run.clicked && run.reloads === 0 && !run.message && handled && (id !== 'O1' || run.seen.errorScreen === true)
}

/** Is this stored run right? By the record alone: the `ok` written in it is not looked at. */
export function isRight(suite, run, setup) {
  if (suite === 'library') {
    const test = CASES.find(({ id }) => id === run.case)
    return libraryDid(run, test) === test.expect({ setup, config: run.config })
  }
  if (suite === 'stock') return stockDid(run) !== 'wrong'
  if (suite === 'once') return onceHolds(run)
  if (suite === 'ordinary') return ordinaryHolds(run)
  if (suite === 'text') return run.held === run.expected
  return Object.entries(run.expected).every(([key, value]) => JSON.stringify(run.got[key]) === JSON.stringify(value))
}

/** What a person sees on stock Next.js, in words for the table. */
export function stockDid(run) {
  const { seen, worked, clicked } = run
  if (!clicked || seen.unreadable) return 'wrong'
  const lost = seen.draft && !seen.draft.kept ? ', text lost' : ''
  if (seen.errorScreen) return `error screen${lost}`
  if (seen.documents > 0) return `full page load${lost}`
  if (worked && seen.serverRelease === '2') return 'works'
  return worked ? `the action ran, the page stays old${lost}` : `the click does nothing${lost}`
}

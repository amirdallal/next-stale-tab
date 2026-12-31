// Takes one safety out of the built package at a time. A named unit test has to turn red for each, or this fails.
// A mutant is a list of [file, code, what it becomes]; each code has to be there exactly once.
import { spawn } from 'node:child_process'
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../..', import.meta.url))
const dist = path.join(root, 'dist')
const USED = ['recovery.js', 'if (parts.once.used())', 'if (false)']
const STAMPED = ['once.js', 'if (stamped())', 'if (false)']
const JUST = ['once.js', "?.type === 'reload' && page.now() < QUIET_MS", '&& false']
const MUTANTS = [
  { safety: 'the check', red: 'check: a chunk error with every file still there does not reload', edits: [['recovery.js', 'if (check && !check.gone)', 'if (false)']] },
  { safety: 'the "already used" answer', red: 'once: a failure after the reload stops', edits: [USED] },
  { safety: 'any guard, so a second reload happens', red: 'loop: a tab that fails on every load reloads once, then stops', edits: [USED, STAMPED, JUST] },
  { safety: 'the page-age guard', red: 'loop: an app that clears its storage on every load gets no second reload', edits: [JUST] },
  { safety: 'the stamp', red: 'loop: the stamp alone stops a tab whose browser says nothing of a reload', edits: [['once.js', "Number(storage().getItem(STAMP) ?? 0)", '0']] },
  { safety: 'the text test, both looks', red: 'typed-text: text on the page holds the reload', edits: [['recovery.js', "parts.hasText() ? 'unsaved' : 'reloading'", "'reloading'"], ['recovery.js', 'if (parts.hasText())', 'if (false)']] },
  { safety: 'the last look before the reload', red: 'last look: text put back by a listener holds', edits: [['recovery.js', 'if (parts.hasText())', 'if (false)']] },
  { safety: 'the words of an unknown action', red: 'ordinary: the name UnrecognizedActionError with other words', edits: [['classify.js', ' && NOT_FOUND.test(e.message)', '']] },
  { safety: "Turbopack's whole sentence", red: "ordinary: a part of Turbopack's sentence", edits: [['classify.js', 'NO_FACTORY.test(e.message)', "e.message.includes('module factory is not available')"]] },
  { safety: 'the rule for text it cannot tell', red: 'moved text: the 101st draft drawn again holds', edits: [['text.js', 'const unsure = (node) => isNew(node)', 'const unsure = (node) => false']] },
  { safety: 'the question whether anyone typed before the start', red: 'unsure: typed before the start', edits: [['text.js', 'typedEarly ||= typedUnheard(view, heard)', 'void 0']] },
  { safety: 'the question asked again at each look', red: 'unsure: keys the browser counts only after the start', edits: [['text.js', 'let typedEarly = touchedBefore(view)', 'let typedEarly = touchedBefore(view) || typedUnheard(view, new Map())'], ['text.js', 'typedEarly ||= typedUnheard(view, heard)', 'void 0']] },
  { safety: 'the answer of a browser that does not count', red: 'unsure: a browser that does not count keys', edits: [['text.js', 'let typedEarly = touchedBefore(view)', 'let typedEarly = false']] },
  { safety: 'the note of the page\'s own text', red: 'unsure: text that was there before the first key', edits: [['text.js', 'given.set(other, textIn(other))', 'void 0']] },
  { safety: 'listening ahead of React', red: "unsure: the page's text is noted before", edits: [['text.js', 'view.addEventListener(type, onSign, true)', 'doc.addEventListener(type, onSign, true)']] },
  { safety: 'weak memory of edited fields', red: 'removed fields: nothing keeps', edits: [['text.js', 'const edited = new WeakSet()', 'const edited = new Set()']] },
  { safety: 'the rule that a script must have run', red: 'evidence: a tag the browser never ran', edits: [['check.js', 'const failed = new Set()', 'const failed = new Set(); for (const script of doc.scripts) ran.add(script.src)']] },
  { safety: 'the shared check', red: 'one check at a time', edits: [['check.js', 'running ??= ', 'running = ']] },
  { safety: 'a hold for each form', red: 'keep the form: two forms that fail together', edits: [['form.js', 'forms.forEach((form) => form && held.add(form))', 'last && held.add(last.deref())']] },
  { safety: 'the memory of a form that waits', red: 'keep the form: an action that had to wait', edits: [['form.js', 'waiting.map((ref) => ref.deref()).filter((form) => form && ranFor.has(form))', '[]']] },
  { safety: 'stopping the reset', red: 'keep the form: a form whose action failed keeps its text', edits: [['form.js', 'event.preventDefault()', 'void 0']] },
  { safety: 'the editor around a pasted paragraph', red: 'a paste into a paragraph of an editor', edits: [['text.js', 'path.find((step) => isField(step) || isEditor(step)) ?? path[0]', 'path[0]']] },
  { safety: 'the tag a preloaded file needs', red: 'evidence: a preloaded file counts once', edits: [['check.js', "initiatorType === 'script' || ", 'true || ']] },
  { safety: 'evidence without a status', red: 'evidence: without a status', edits: [['check.js', 'responseStatus ? responseStatus >= 400 : failed.has(name)', '!(responseStatus < 400)']] },
  { safety: 'the offline question', red: 'ordinary: offline is never a stale build', edits: [['recovery.js', 'if (!parts.online())', 'if (false)']] },
  { safety: 'the question whether a swallowed error was a stale one', red: 'ordinary: soon after a reload', edits: [['react.js', ' || decision.check?.gone === false', '']] },
]

const originals = Object.fromEntries(readdirSync(dist).filter((file) => file.endsWith('.js')).map((file) => [file, readFileSync(path.join(dist, file), 'utf8')]))
const TESTS = ['classify', 'recovery', 'once', 'check', 'text', 'keep-form'].map((name) => `test/unit/${name}.test.mjs`)
// Each mutant is a copy of the package and its tests, so they can run side by side and `dist/` is never touched. Inside
// node_modules, because there they find React and jsdom.
const COPIES = path.join(root, 'node_modules', '.mutants')
function run(name, code) {
  const place = path.join(COPIES, name)
  mkdirSync(path.join(place, 'dist'), { recursive: true })
  writeFileSync(path.join(place, 'package.json'), '{ "type": "module" }\n')
  for (const [file, text] of Object.entries(code)) writeFileSync(path.join(place, 'dist', file), text)
  cpSync(path.join(root, 'test', 'unit'), path.join(place, 'test', 'unit'), { recursive: true })
  return new Promise((resolve) => {
    const child = spawn(process.execPath, ['--test', '--test-concurrency=2', '--test-reporter=tap', ...TESTS], { cwd: place, stdio: ['ignore', 'pipe', 'inherit'] })
    let out = ''
    child.stdout.on('data', (data) => (out += data))
    child.on('close', (status) => resolve({ status, red: [...out.matchAll(/^\s*not ok \d+ - (.*)$/gm)].map((match) => match[1]).filter((test) => !test.endsWith('.test.mjs')) }))
  })
}
function mutate(edits) {
  const code = { ...originals }
  for (const [file, from, to] of edits) {
    if (code[file].split(from).length !== 2) throw new Error(`${file}: cannot find exactly one "${from}"`)
    code[file] = code[file].replace(from, () => to)
  }
  return code
}

rmSync(COPIES, { recursive: true, force: true })
const before = await run('none', originals)
let failed = before.status !== 0
if (failed) console.log(`the tests are red before any mutation: ${before.red.join(' | ')}`)
const queue = MUTANTS.map((mutant, i) => ({ ...mutant, name: String(i), code: mutate(mutant.edits) }))
async function work() {
  for (let next = queue.shift(); next; next = queue.shift()) {
    const { red } = await run(next.name, next.code)
    const caught = red.some((name) => name.startsWith(next.red))
    failed ||= !caught
    console.log(`${caught ? 'red as it must be' : 'NOT CAUGHT'}: without ${next.safety}: ${red.join(' | ') || 'nothing failed'}`)
  }
}
await Promise.all(Array.from({ length: 4 }, work))
rmSync(COPIES, { recursive: true, force: true })
process.exit(failed ? 1 : 0)

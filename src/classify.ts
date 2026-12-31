export type StaleKind = 'action' | 'chunk' | 'mixed'
export interface StaleMatch {
  kind: StaleKind
  rule: string
}
interface Read {
  name: string
  message: string
  stack: string
}
interface Rule {
  id: string
  kind: StaleKind
  /** The setups where the browser tests saw this rule match after a deploy. */
  seenOn: readonly string[]
  test: (error: Read) => boolean
}

const N16 = ['n16-turbopack', 'n16-webpack']

// Webpack's own wording is plain JavaScript, so the first frame has to be webpack's runtime file.
function fromWebpackRuntime(error: Read): boolean {
  if (error.name !== 'TypeError' || !/^[$\w]+\[[$\w]+\] is not a function/.test(error.message)) return false
  const top = error.stack.split('\n').find((line) => /^\s*at /.test(line) || /@\S+:\d/.test(line))
  return top !== undefined && /\/_next\/static\/chunks\/webpack[-.\w]*\.js/.test(top)
}

// Next.js's whole sentences, read in the published 16.5.3 and 15.5.31. A part of one can turn up in an app's own error.
const NOT_FOUND = /^Server Action "[^"]*" was not found on the server\. \nRead more: https:\/\/nextjs\.org\/docs\/messages\/failed-to-find-server-action$/
const NO_FACTORY =
  /^Module .+ was instantiated (?:as a runtime entry of chunk .+|because it was required from module .+), but the module factory is not available\.(?: It might have been deleted in an HMR update\.)?$/

export const RULES: readonly Rule[] = [
  // Next.js raises this only when the server's own answer says it does not know the action. The name alone is not enough:
  // this rule reloads without asking the server about files, and any code can give an error a name.
  { id: 'action-name', kind: 'action', seenOn: [...N16, 'n15-turbopack', 'n15-webpack'], test: (e) => e.name === 'UnrecognizedActionError' && NOT_FOUND.test(e.message) },
  { id: 'chunk-name', kind: 'chunk', seenOn: [...N16, 'n15-webpack'], test: (e) => e.name === 'ChunkLoadError' },
  // Next.js 15 with Turbopack throws a plain Error, so only its words say what it is.
  { id: 'chunk-words', kind: 'chunk', seenOn: ['n15-turbopack'], test: (e) => /^Failed to load chunk \S+ from (module|runtime) /.test(e.message) },
  // A known action answered by the new build: the page data names code this tab does not have.
  { id: 'mixed-turbopack', kind: 'mixed', seenOn: ['n16-turbopack'], test: (e) => NO_FACTORY.test(e.message) },
  { id: 'mixed-webpack', kind: 'mixed', seenOn: ['n16-webpack', 'n15-webpack'], test: fromWebpackRuntime },
]

/** What a thrown value looks like, from its wording. This raises the question; it never decides a reload. */
export function classify(thrown: unknown): StaleMatch | null {
  if (thrown === null || typeof thrown !== 'object') return null
  const { name, message, stack } = thrown as Partial<Read>
  const error = { name: String(name ?? ''), message: String(message ?? ''), stack: String(stack ?? '') }
  const rule = RULES.find((candidate) => candidate.test(error))
  return rule ? { kind: rule.kind, rule: rule.id } : null
}

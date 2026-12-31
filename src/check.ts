// Does the server still have the script files this tab is running?
// Only scripts that loaded and ran are asked about: the file that just failed proves nothing by itself, and neither does a
// tag the browser never ran (another type, `nomodule`) or a file that was only preloaded.
//
// Script tags alone are not enough. Webpack takes its tags out of the page once they have loaded, so a watcher that
// starts a moment later never sees them. The browser's own resource list remembers them.

export interface CheckResult {
  gone: boolean
  asked: number
  missing: number
}
export interface ScriptWatch {
  check(): Promise<CheckResult>
  stop(): void
}

const PATIENCE_MS = 5000
const isOurs = (src: string) => src.includes('/_next/static/') && /\.js(\?|$)/.test(src)
const isCode = (script: HTMLScriptElement) => !script.hasAttribute('nomodule') &&/^(|module|(text|application)\/(x-)?javascript)$/i.test(script.type)

async function statusOf(src: string): Promise<number> {
  try {
    const answer = await fetch(src, { method: 'HEAD', cache: 'no-store', signal: AbortSignal.timeout(PATIENCE_MS) })
    return answer.status
  } catch {
    return 0
  }
}

export function watchScripts(doc: Document): ScriptWatch {
  const ran = new Set<string>()
  const failed = new Set<string>()
  let running: Promise<CheckResult> | null = null

  const mark = (src: string, didRun: boolean) => {
    // The last answer counts: a file that failed once and then loaded is a file this tab runs.
    ;(didRun ? ran : failed).add(src)
    ;(didRun ? failed : ran).delete(src)
  }
  const onEvent = ({ type, target }: Event) => {
    if (target instanceof HTMLScriptElement && isOurs(target.src) && isCode(target)) mark(target.src, type === 'load')
  }
  const take = (entries: PerformanceEntryList) => {
    for (const { name, initiatorType, responseStatus } of entries as PerformanceResourceTiming[]) {
      // The check's own requests are in this list too, as `fetch`.
      if (!isOurs(name) || (initiatorType !== 'script' && initiatorType !== 'link')) continue
      if (responseStatus >= 400) mark(name, false)
      // WebKit has no status here at all, and other browsers say 0 for a script from another site (an asset host). Such a file
      // counts unless its error was seen.
      if (responseStatus ? responseStatus >= 400 : failed.has(name)) continue
      // A preloaded file counts only if a script tag then used it.
      if (initiatorType === 'script' || [...doc.scripts].some((script) => script.src === name && isCode(script))) mark(name, true)
    }
  }
  const resources = new PerformanceObserver((list) => take(list.getEntries()))
  resources.observe({ type: 'resource', buffered: true })
  doc.addEventListener('load', onEvent, true)
  doc.addEventListener('error', onEvent, true)

  async function ask(): Promise<CheckResult> {
    take(resources.takeRecords())
    const asked = [...ran]
    const answers = await Promise.all(asked.map(statusOf))
    const missing = answers.filter((status) => status === 404).length
    return { gone: missing > 0, asked: asked.length, missing }
  }

  return {
    // Errors come in groups. They all wait for the one answer.
    check: () => (running ??= ask().finally(() => (running = null))),
    stop() {
      resources.disconnect()
      doc.removeEventListener('load', onEvent, true)
      doc.removeEventListener('error', onEvent, true)
    },
  }
}

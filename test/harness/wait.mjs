import { sleep } from './tab.mjs'

export async function until(test, ms) {
  for (const end = Date.now() + ms; Date.now() < end; await sleep(100)) if (await test()) return true
  return false
}

/** A page load counts from its request. On a slow machine the old page stays up for seconds more, so wait for the new one. */
export const whenArrived = (tab) => until(() => tab.log.arrived > 0, 15_000)

// React has taken over the button, so a click will be heard.
const alive = (selector) =>
  Object.keys(document.querySelector(selector) ?? {}).some((key) => key.startsWith('__reactProps'))
export const whenAlive = (page, selector) =>
  page.waitForFunction(alive, selector, { timeout: 15_000 }).then(() => true, () => false)

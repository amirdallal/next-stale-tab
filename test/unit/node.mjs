// What the unit tests need to run on Node 20.9.0, the oldest version the package allows, as well as on 22.21.0.
import { readFileSync } from 'node:fs'
import { mock } from 'node:test'

/** Mocks `setTimeout` and nothing else. Node 20.9 wants a list. Newer versions want an object, and mock the clock too if given a list. */
export function mockSetTimeout() {
  mock.timers.reset()
  mock.timers.enable(process.version.startsWith('v20.9.') ? ['setTimeout'] : { apis: ['setTimeout'] })
}

const jsdom = JSON.parse(readFileSync(new URL(import.meta.resolve('jsdom/package.json')), 'utf8')).version
/**
 * Why the memory test cannot run here, or false. jsdom 29 does not start on Node 20.9, and jsdom 26.1.0, the newest that
 * does, keeps the answer to every query itself: one `querySelectorAll('*')` holds a removed field, with no library loaded.
 */
export const JSDOM_KEEPS_NODES = jsdom === '26.1.0' && 'jsdom 26.1.0 itself keeps every node it was asked for'

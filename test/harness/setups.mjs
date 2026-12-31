import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const TEST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const RUN_ROOT = process.env.STALE_TAB_RUN_ROOT ?? path.join(os.tmpdir(), 'next-stale-tab-run')
export const VERSIONS = { n16: '16.5.3', n15: '15.5.31' }
export const PLAYWRIGHT = '1.66.1'

export const SETUPS = [
  { id: 'n16-turbopack', major: 'n16', bundler: 'turbopack', ports: [4340, 4341, 4348] },
  { id: 'n16-webpack', major: 'n16', bundler: 'webpack', ports: [4342, 4343, 4349] },
  { id: 'n15-turbopack', major: 'n15', bundler: 'turbopack', ports: [4344, 4345, 4350] },
  { id: 'n15-webpack', major: 'n15', bundler: 'webpack', ports: [4346, 4347, 4351] },
]

// plain: nothing set. pinned: a deployment id per build and one shared action key.
// keyed: the shared action key alone, so nothing but the code itself differs between two builds.
export const CONFIGS = ['plain', 'pinned']
export const TRIPWIRE_CONFIGS = [...CONFIGS, 'keyed']

// A fixed 32-byte test key for this scratch app only.
const SCRATCH_KEY = Buffer.from('lantern-library-scratch-key-0001').toString('base64')

// One folder per Next.js version stands in for the container image: node_modules, and every built site.
export const imageDir = (major) => path.join(RUN_ROOT, major)
// Every site is built at this one path, as every container image would be, then moved to its own folder.
export const buildDir = (major) => path.join(imageDir(major), 'sites', 'site')
export const siteDir = (kind, setup, config, release) =>
  path.join(imageDir(setup.major), 'sites', `${kind}-${setup.bundler}-${config}-${release}`)

export function siteEnv(config, release) {
  const env = { ...process.env, NEXT_TELEMETRY_DISABLED: '1' }
  delete env.NODE_ENV
  delete env.LANTERN_DEPLOYMENT_ID
  delete env.NEXT_SERVER_ACTIONS_ENCRYPTION_KEY
  if (config !== 'plain') env.NEXT_SERVER_ACTIONS_ENCRYPTION_KEY = SCRATCH_KEY
  if (config === 'pinned') env.LANTERN_DEPLOYMENT_ID = `lantern-${release}`
  return env
}
export const nextBin = (major) => path.join(imageDir(major), 'node_modules', 'next', 'dist', 'bin', 'next')

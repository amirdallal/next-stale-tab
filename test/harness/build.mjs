// node build.mjs <kind> <release,release> [config,config] [part of a setup id]
// Lays the app's layers over each other and builds each site from clean, one build at a time.
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, readFileSync, renameSync, rmSync } from 'node:fs'
import path from 'node:path'
import { CONFIGS, SETUPS, TEST, buildDir, nextBin, siteDir, siteEnv } from './setups.mjs'

const [kind, releases, configs = CONFIGS.join(','), only = ''] = process.argv.slice(2)
const app = path.join(TEST, 'app')
// What a kind adds to the plain app. The library itself comes from node_modules, as in any app.
const KINDS = {
  stock: [],
  library: [['app/with-library', '.']],
}
if (!KINDS[kind] || !releases) throw new Error('usage: build.mjs <kind> <releases> [configs] [setup]')

// On Windows a virus scanner can hold a fresh build for a moment.
async function move(from, to) {
  for (let left = 20; ; left--) {
    try {
      return renameSync(from, to)
    } catch (error) {
      if (error.code !== 'EPERM' || left === 0) throw error
      await new Promise((resolve) => setTimeout(resolve, 500))
    }
  }
}

function lay(dir, release) {
  rmSync(dir, { recursive: true, force: true })
  cpSync(path.join(app, 'base'), dir, { recursive: true })
  // `twin` is build 1 again, unchanged: what differs then is the build itself, not the code.
  if (release !== '1' && release !== 'twin') cpSync(path.join(app, `release-${release}`), dir, { recursive: true })
  const removed = path.join(dir, 'REMOVED.json')
  if (existsSync(removed)) {
    for (const gone of JSON.parse(readFileSync(removed, 'utf8'))) rmSync(path.join(dir, gone))
    rmSync(removed)
  }
  for (const [from, to] of KINDS[kind]) cpSync(path.join(TEST, from), path.join(dir, to), { recursive: true })
}

for (const setup of SETUPS.filter((s) => s.id.includes(only)))
  for (const config of configs.split(','))
    for (const release of releases.split(',')) {
      const site = siteDir(kind, setup, config, release)
      const dir = buildDir(setup.major)
      lay(dir, release)
      const args = [nextBin(setup.major), 'build']
      // Next 16 builds with Turbopack unless told otherwise; Next 15 the other way round.
      if (setup.major === 'n16' && setup.bundler === 'webpack') args.push('--webpack')
      if (setup.major === 'n15' && setup.bundler === 'turbopack') args.push('--turbopack')
      const started = Date.now()
      const out = spawnSync(process.execPath, args, { cwd: dir, env: siteEnv(config, release), encoding: 'utf8' })
      const ok = out.status === 0 && existsSync(path.join(dir, '.next', 'BUILD_ID'))
      console.log(ok ? 'ok  ' : 'FAIL', setup.id, config, `release ${release}`, `${Date.now() - started} ms`)
      if (!ok) {
        console.log(out.stdout, out.stderr)
        process.exit(1)
      }
      rmSync(site, { recursive: true, force: true })
      await move(dir, site)
    }

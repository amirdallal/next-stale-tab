// Installs next and react into one folder per Next.js version, and Playwright beside them. Then packs the library, as
// npm would publish it, and installs that file in each folder: the test app imports it by its package name.
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { noteLibrary } from './library.mjs'
import { PLAYWRIGHT, RUN_ROOT, TEST, VERSIONS, imageDir } from './setups.mjs'

const npm = (cwd, what = '') =>
  new Promise((resolve, reject) => {
    const args = `npm install ${what} --ignore-scripts --no-audit --no-fund --legacy-peer-deps --registry=https://registry.npmjs.org/`
    const child = spawn(args, { cwd, shell: true, stdio: 'inherit' })
    child.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`npm ${code} in ${cwd}`))))
  })

async function install(dir, manifest) {
  if (existsSync(path.join(dir, 'node_modules'))) return
  mkdirSync(dir, { recursive: true })
  writeFileSync(path.join(dir, 'package.json'), `${JSON.stringify(manifest, null, 2)}\n`)
  await npm(dir)
}

const app = JSON.parse(readFileSync(path.join(TEST, 'app', 'package.json'), 'utf8'))
await Promise.all([
  install(path.join(RUN_ROOT, 'tools'), { private: true, dependencies: { 'playwright-core': PLAYWRIGHT } }),
  ...Object.entries(VERSIONS).map(([major, next]) =>
    install(imageDir(major), { ...app, dependencies: { ...app.dependencies, next } }),
  ),
])

const root = path.resolve(TEST, '..')
const packed = path.join(RUN_ROOT, 'packed')
rmSync(packed, { recursive: true, force: true })
mkdirSync(packed, { recursive: true })
const pack = spawnSync(`npm pack --pack-destination "${packed}"`, { cwd: root, shell: true, stdio: 'inherit' })
if (pack.status !== 0) throw new Error('npm pack failed')
const [file] = readdirSync(packed)
console.log('library', JSON.stringify(noteLibrary(path.join(packed, file))))
await Promise.all(
  Object.keys(VERSIONS).map(async (major) => {
    // Installed anew each time, or npm keeps the older file of the same version.
    rmSync(path.join(imageDir(major), 'node_modules', 'next-stale-tab'), { recursive: true, force: true })
    await npm(imageDir(major), `--no-save "${path.join(packed, file)}"`)
  }),
)

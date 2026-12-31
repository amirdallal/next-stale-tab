// Compiles src/ to dist/ from clean, with the project's own compiler.
import { spawnSync } from 'node:child_process'
import { rmSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
rmSync(path.join(root, 'dist'), { recursive: true, force: true })
// Not `bin/tsc`: Node 20.9 does not run a module without a file extension.
const tsc = path.join(root, 'node_modules', 'typescript', 'lib', 'tsc.js')
process.exit(spawnSync(process.execPath, [tsc, '-p', root], { cwd: root, stdio: 'inherit' }).status ?? 1)

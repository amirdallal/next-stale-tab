// Takes the one lazy chunk that holds `marker` out of a build while `work` runs, then puts it back.
import { mkdirSync, readFileSync, readdirSync, renameSync } from 'node:fs'
import path from 'node:path'
import { RUN_ROOT } from './setups.mjs'

export async function withoutChunk(dir, marker, work) {
  const chunks = path.join(dir, '.next', 'static', 'chunks')
  const files = readdirSync(chunks, { recursive: true })
    .map((file) => path.join(chunks, String(file)))
    .filter((file) => file.endsWith('.js') && readFileSync(file, 'utf8').includes(marker))
  if (files.length !== 1) throw new Error(`${files.length} chunks hold "${marker}" in ${dir}`)
  const aside = path.join(RUN_ROOT, 'aside', `${path.basename(files[0])}-${Date.now()}`)
  mkdirSync(path.dirname(aside), { recursive: true })
  renameSync(files[0], aside)
  try {
    return await work(path.basename(files[0]))
  } finally {
    renameSync(aside, files[0])
  }
}

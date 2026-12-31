// Starts and stops `next start` by the process this script spawned. Never touches another process.
import { spawn } from 'node:child_process'
import net from 'node:net'
import { nextBin, siteEnv } from './setups.mjs'

const listening = (port) =>
  new Promise((resolve) => {
    const socket = net.connect(port, '127.0.0.1')
    socket.on('connect', () => (socket.destroy(), resolve(true)))
    socket.on('error', () => resolve(false))
  })
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function until(port, wanted, what) {
  for (let i = 0; i < 300; i++) {
    if ((await listening(port)) === wanted) return
    await sleep(100)
  }
  throw new Error(`port ${port}: ${what}`)
}

export async function startServer({ setup, config, release, dir, port }) {
  if (await listening(port)) throw new Error(`port ${port} is taken before start`)
  const args = [nextBin(setup.major), 'start', '-p', String(port), '-H', '127.0.0.1']
  const child = spawn(process.execPath, args, { cwd: dir, env: siteEnv(config, release) })
  let log = ''
  child.stdout.on('data', (data) => (log += data))
  child.stderr.on('data', (data) => (log += data))
  await until(port, true, 'server did not start')
  return {
    pid: child.pid,
    log: () => log,
    async stop() {
      if (child.exitCode !== null || child.signalCode !== null) return
      const gone = new Promise((resolve) => child.once('exit', resolve))
      // Not a polite stop: on Linux `next start` would wait for the open tabs to let go of their connections.
      child.kill('SIGKILL')
      await gone
      await until(port, false, 'still answering after stop')
    },
  }
}

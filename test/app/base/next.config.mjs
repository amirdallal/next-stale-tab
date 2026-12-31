import path from 'node:path'

// Two folders up is the folder that stands in for one container image: it holds node_modules.
const image = path.resolve(import.meta.dirname, '..', '..')
const deploymentId = process.env.LANTERN_DEPLOYMENT_ID

export default {
  ...(deploymentId ? { deploymentId } : {}),
  outputFileTracingRoot: image,
  turbopack: { root: image },
  // Ten small pages do not need one build process per core.
  experimental: { cpus: 2 },
}

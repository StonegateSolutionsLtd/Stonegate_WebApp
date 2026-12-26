// Builds the TinaCMS editor (public/cms) before `next build`.
//
// The website itself does not need Tina to build: pages read content/*.json directly. So a missing key or a
// TinaCloud problem (e.g. the editing branch not indexed yet) must never block a deploy. In that case this
// script prints a warning, the site builds as usual, and /cms is simply not available on that deployment.
import { spawnSync } from 'node:child_process'

const missing = ['NEXT_PUBLIC_TINA_CLIENT_ID', 'TINA_TOKEN'].filter(name => !process.env[name])

if (missing.length) {
  console.warn(`\n⚠ TinaCMS editor skipped: ${missing.join(' and ')} not set. The site builds without /cms.\n`)
  process.exit(0)
}

// --skip-cloud-checks: by default the build compares our schema with TinaCloud's copy and stops on any difference.
// That copy lags behind pushes and flagged a built-in type we never use ('Reference'), so it blocked the editor
// for no real reason. The schema itself is still checked locally when the editor is built.
// The timeout keeps a slow TinaCloud from ever holding a deploy for long.
const TIMEOUT_MS = 5 * 60 * 1000
const result = spawnSync('npx', ['tinacms', 'build', '--noTelemetry', '--skip-cloud-checks'], { stdio: 'inherit', timeout: TIMEOUT_MS, killSignal: 'SIGKILL' })

if (result.error?.code === 'ETIMEDOUT') {
  console.warn(`\n⚠ TinaCMS editor build gave up after ${TIMEOUT_MS / 60000} minutes (is the branch indexed in TinaCloud?). The site builds without /cms.\n`)
} else if (result.status !== 0) {
  console.warn('\n⚠ TinaCMS editor build failed (see above). The site builds without /cms on this deployment.\n')
}
process.exit(0)

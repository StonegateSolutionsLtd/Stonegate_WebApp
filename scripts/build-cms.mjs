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

const result = spawnSync('npx', ['tinacms', 'build', '--noTelemetry'], { stdio: 'inherit' })

if (result.status !== 0) {
  console.warn('\n⚠ TinaCMS editor build failed (see above). The site builds without /cms on this deployment.\n')
}
process.exit(0)

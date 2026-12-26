// Vercel's "Ignored Build Step" (vercel.json ignoreCommand): exit 0 skips the build, exit 1 builds.
//
// Every Save in the CMS is a commit on the agency's branch (itgrity). Those saves don't need a deployment: the
// editor's live preview takes the content straight from TinaCloud, saved or not. So commits made by the CMS on
// itgrity are not built. Everything else builds as before: main (the live site), dev, your own pushes to itgrity
// (for example merging main into it), and any manual Redeploy from the Vercel dashboard.
const branch = process.env.VERCEL_GIT_COMMIT_REF ?? ''
const message = process.env.VERCEL_GIT_COMMIT_MESSAGE ?? ''

const CMS_BRANCH = 'itgrity'
const CMS_COMMIT = /^(TinaCMS content update|Update from TinaCMS)/

if (branch === CMS_BRANCH && CMS_COMMIT.test(message.trim())) {
  console.log(`Skipping the build: "${message.split('\n')[0]}" is a CMS save on ${branch}; the editor previews it without a deployment.`)
  process.exit(0)
}
console.log(`Building ${branch || 'this commit'}.`)
process.exit(1)

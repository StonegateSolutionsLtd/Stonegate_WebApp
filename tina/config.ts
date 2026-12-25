import { defineConfig } from 'tinacms'
import { cityCollection } from './collections/city'
import { guideCollection } from './collections/guide'
import { landingCollection } from './collections/landing'
import { pageCollection } from './collections/page'
import { serviceCollection } from './collections/service'

// TinaCloud reads these from Vercel / .env.local. Local `npm run dev` works without them (it edits the files on disk).
//
// Every edit made in the CMS is committed to this one branch, whichever deployment the editor is opened on.
// The agency works here only; the owner reviews and merges it with a pull request. Without TinaCloud's
// Editorial Workflow there is no branch switcher, so editors cannot pick dev or main.
const CMS_BRANCH = 'itgrity'

export default defineConfig({
  branch: CMS_BRANCH,
  clientId: process.env.NEXT_PUBLIC_TINA_CLIENT_ID,
  token: process.env.TINA_TOKEN,

  // Linked services and cities only need their path in the editor's queries (keeps the live preview light)
  client: { referenceDepth: 1 },

  // /admin is the Supabase dispatch admin, so the CMS editor lives at /cms
  build: { outputFolder: 'cms', publicFolder: 'public' },

  // Git-backed media rooted at public/ itself, so existing paths like /apartment/photo.png round-trip unchanged.
  // (A mediaRoot such as 'uploads' makes Tina rewrite every saved image path to /uploads/..., breaking them.)
  // New uploads go wherever the editor puts them in the media manager; ask the agency to use the uploads/ folder.
  media: { tina: { publicFolder: 'public', mediaRoot: '' } },

  schema: {
    collections: [pageCollection, serviceCollection, cityCollection, landingCollection, guideCollection],
  },
})

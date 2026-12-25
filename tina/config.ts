import { defineConfig } from 'tinacms'
import { cityCollection } from './collections/city'
import { guideCollection } from './collections/guide'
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

  // /admin is the Supabase dispatch admin, so the CMS editor lives at /cms
  build: { outputFolder: 'cms', publicFolder: 'public' },

  // Git-backed media: uploads are committed to public/uploads through the same pull request as the edit
  media: { tina: { publicFolder: 'public', mediaRoot: 'uploads' } },

  schema: {
    collections: [serviceCollection, cityCollection, guideCollection],
  },
})

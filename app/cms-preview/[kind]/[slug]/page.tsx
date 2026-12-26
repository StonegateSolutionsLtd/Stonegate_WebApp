import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import LivePreview from '@/components/cms/LivePreview'
import ServicePage from '@/components/moving/ServicePage'
import CityPage from '@/components/moving/CityPage'
import GuidePage from '@/components/guides/GuidePage'
import LandingPage from '@/components/pages/LandingPage'
import { findService } from '@/lib/moving-services'
import { getCity } from '@/lib/seo/cities'
import { getGuide } from '@/lib/guides'
import { getLandingPage } from '@/lib/landing'
import type { CmsCollection } from '@/lib/cms/queries'

/**
 * Where the CMS editor shows services, cities, guides and landing pages while they are edited.
 * Rendered on request (not at build), so a page saved a moment ago shows here right away, before the site has
 * rebuilt; inside the editor the live preview then replaces it with the unsaved edits as they are typed.
 * Not for visitors: noindex, disallowed in robots.txt and linked from nowhere.
 */
export const dynamic = 'force-dynamic'

export const metadata: Metadata = { robots: { index: false, follow: false } }

const KINDS = ['service', 'city', 'guide', 'landing'] as const
type Kind = (typeof KINDS)[number]

function savedPage(kind: Kind, slug: string) {
  switch (kind) {
    case 'service': { const s = findService(slug); return s && <ServicePage service={s} /> }
    case 'city': { const c = getCity(slug); return c && <CityPage city={c} /> }
    case 'guide': { const g = getGuide(slug); return g && <GuidePage guide={g} /> }
    case 'landing': { const p = getLandingPage(slug); return p && <LandingPage page={p} /> }
  }
}

export default async function Page({ params }: PageProps<'/cms-preview/[kind]/[slug]'>) {
  const { kind, slug } = await params
  if (!(KINDS as readonly string[]).includes(kind) || !/^[a-z0-9-]+$/.test(slug)) notFound()
  const saved = savedPage(kind as Kind, slug)
  return (
    <LivePreview kind={kind as CmsCollection} slug={slug}>
      {saved ?? (
        // Saved in the editor but not on this deployment yet: the editor's data fills this in a moment
        <div className="min-h-screen flex items-center justify-center p-10 text-center text-[17px]" style={{ color: '#655560' }}>
          Loading the preview… If this stays, open the page from the editor.
        </div>
      )}
    </LivePreview>
  )
}

'use server'

import fs from 'node:fs'
import path from 'node:path'
import type { ReactNode } from 'react'
import ServicePage from '@/components/moving/ServicePage'
import CityPage from '@/components/moving/CityPage'
import GuidePage from '@/components/guides/GuidePage'
import BurnabyPage from '@/components/pages/BurnabyPage'
import AboutPage from '@/components/pages/AboutPage'
import PricingPage from '@/components/pages/PricingPage'
import ReviewsPage from '@/components/pages/ReviewsPage'
import Hero from '@/components/landing/Hero'
import LandingPage from '@/components/pages/LandingPage'
import { landingFromStored, type LandingContent } from '@/lib/landing'
import { serviceFromStored, type StoredService } from '@/lib/moving-services'
import { cityFromStored, type StoredCity } from '@/lib/seo/cities'
import { guideFromStored, type StoredGuide } from '@/lib/guides'
import type { AboutContent, BurnabyContent, HomeContent, PricingContent, ReviewsContent } from '@/lib/pages'
import type { CmsCollection } from './queries'

/**
 * CMS live preview: renders a page with the editor's unsaved values, using the same page component and the
 * same stored-content conversion as the real page. Called only from inside the editor at /cms (see
 * components/cms/LivePreview.tsx). It saves nothing and reads nothing private: it returns the page for the
 * values it is given, which is what the static page would show if those values were saved.
 */

const MAX_DOC_CHARS = 500_000
const SLUG = /^[a-z0-9-]+$/

/** List fields whose items use templates: GraphQL names each item's type <Collection><Field><Template> */
const TEMPLATED_LISTS: Partial<Record<CmsCollection, Record<string, string>>> = {
  guide: { body: 'GuideBody' },
  landing: { sections: 'LandingSections' },
}

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

/**
 * Online, TinaCloud hands images to the editor as its own addresses
 * (https://assets.tina.io/<project>/[__staging/<branch>/__file/]about/photo.png). The content files store site paths
 * (/about/photo.png), so use the site path when this deployment has the file, and keep TinaCloud's address for an
 * image uploaded since the last build (next.config.ts allows that host).
 */
const TINA_ASSET = /^https:\/\/assets\.tina\.io\/[^/]+(?:\/__staging\/.+?\/__file)?(\/.+)$/
const PUBLIC_DIR = path.join(process.cwd(), 'public')

function siteImagePath(value: string): string {
  const m = value.match(TINA_ASSET)
  if (!m) return value
  const sitePath = decodeURIComponent(m[1])
  const file = path.join(PUBLIC_DIR, sitePath)
  return file.startsWith(PUBLIC_DIR) && fs.existsSync(file) ? sitePath : value
}

/** Removes GraphQL and editor bookkeeping (__typename, _sys, _content_source, ...) and nulls, keeping the content */
function clean(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(clean)
  if (value && typeof value === 'object') {
    // A linked service or city comes back as the whole document: the content file stores only its path
    const sys = (value as { _sys?: { path?: unknown } })._sys
    if (sys && typeof sys.path === 'string') return sys.path
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value)) {
      if (k.startsWith('_') || v === null || v === undefined) continue
      out[k] = clean(v)
    }
    return out
  }
  if (typeof value === 'string') return siteImagePath(value)
  return value
}

/** Collections whose documents each pick a template: GraphQL names the document type <Collection><Template> */
const TEMPLATED_DOCUMENTS: Partial<Record<CmsCollection, string>> = { page: 'Page' }

/** The editor's document, in the shape of the content file */
function toStored(kind: CmsCollection, doc: Record<string, unknown>): Record<string, unknown> {
  const templated = TEMPLATED_LISTS[kind] ?? {}
  const out: Record<string, unknown> = {}
  const docPrefix = TEMPLATED_DOCUMENTS[kind]
  if (docPrefix && typeof doc.__typename === 'string') out._template = lowerFirst(doc.__typename.replace(docPrefix, ''))
  for (const [k, v] of Object.entries(doc)) {
    if (k === 'id' || k.startsWith('_') || v === null || v === undefined) continue
    if (templated[k] && Array.isArray(v)) {
      const prefix = templated[k]
      out[k] = v.map(item => {
        const typename = String((item as { __typename?: string })?.__typename ?? '')
        return { _template: lowerFirst(typename.replace(prefix, '')), ...(clean(item) as object) }
      })
    } else {
      out[k] = clean(v)
    }
  }
  return out
}

/** One-off pages: the component for each page name in content/pages */
function renderPage(name: string, stored: Record<string, unknown>): ReactNode {
  switch (name) {
    case 'burnaby': return <BurnabyPage content={stored as unknown as BurnabyContent} />
    case 'about': return <AboutPage content={stored as unknown as AboutContent} />
    case 'pricing': return <PricingPage content={stored as unknown as PricingContent} />
    case 'reviews': return <ReviewsPage content={stored as unknown as ReviewsContent} />
    case 'home': return <Hero content={stored as unknown as HomeContent} />
    default: return null
  }
}

export async function renderPreview(kind: CmsCollection, slug: string, doc: unknown): Promise<ReactNode> {
  if (!SLUG.test(slug) || !doc || typeof doc !== 'object' || JSON.stringify(doc).length > MAX_DOC_CHARS) return null
  const stored = toStored(kind, doc as Record<string, unknown>)

  switch (kind) {
    case 'service':
      return <ServicePage service={serviceFromStored(slug, stored as unknown as StoredService)} />
    case 'city':
      return <CityPage city={cityFromStored(slug, stored as unknown as StoredCity)} />
    case 'guide':
      return <GuidePage guide={guideFromStored(slug, stored as unknown as StoredGuide)} />
    case 'page':
      return renderPage(slug, stored)
    case 'landing':
      return <LandingPage page={landingFromStored(slug, stored as unknown as Omit<LandingContent, 'slug'>)} />
    default:
      return null
  }
}

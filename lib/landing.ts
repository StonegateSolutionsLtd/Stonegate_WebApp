import { cachedCollection, linkedSlugs, readCollection } from './content'
import type { Faq, SeoImage } from './seo/site'

/**
 * Landing pages made by editors in the CMS: content/landing/<slug>.json, served at /<slug>.
 * The page is a hero plus a list of sections; see components/pages/LandingPage.tsx for how each one looks.
 */

export type LandingBlock =
  | { _template: 'text'; eyebrow?: string; heading: string; body: string; photo?: SeoImage }
  | { _template: 'services'; heading: string; services?: string[] }
  | { _template: 'price'; note?: string }
  | { _template: 'reviews' }
  | { _template: 'faq'; heading: string; faqs?: Faq[] }
  | { _template: 'cities'; heading: string; cities?: string[] }
  | { _template: 'close'; heading: string; text: string }

export interface LandingContent {
  slug: string
  /** Short name for the page, used in structured data */
  title: string
  metaTitle: string
  metaDescription: string
  keywords?: string[]
  /** Not in the sitemap and noindex while true */
  draft?: boolean
  /** YYYY-MM-DD of the last substantive edit (the sitemap's lastmod) */
  updated: string
  hero: { line1: string; line2: string; divider?: string; dividerInH1?: boolean; intro: string; photo: SeoImage }
  sections: LandingBlock[]
}

/** Turns a stored landing page into what the page renders (also used by the CMS live preview) */
export function landingFromStored(slug: string, stored: Omit<LandingContent, 'slug'>): LandingContent {
  // Service and city links are stored as [{ service: 'content/services/x.json' }]: the sections only need the slugs
  const sections = (stored.sections ?? []).map(block => {
    if (block._template === 'services') return { ...block, services: linkedSlugs(block.services, 'service') }
    if (block._template === 'cities') return { ...block, cities: linkedSlugs(block.cities, 'city') }
    return block
  })
  return { ...stored, slug, sections }
}

export const getLandingPages = cachedCollection('landing', (): LandingContent[] =>
  readCollection<Omit<LandingContent, 'slug'>>('landing').map(p => landingFromStored(p.slug, p)))

export function getLandingPage(slug: string): LandingContent | undefined {
  return getLandingPages().find(p => p.slug === slug)
}

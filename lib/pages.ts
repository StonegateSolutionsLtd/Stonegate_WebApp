import { cachedCollection, readCollection } from './content'
import type { Faq, SeoImage } from './seo/site'

/**
 * One-off pages (Burnaby, about, pricing, reviews, the homepage...): each has its own file in content/pages/<name>.json
 * with a `_template` naming its layout, edited in the CMS under "Pages". The page components decide how they look.
 */

export interface BurnabyContent {
  metaTitle: string
  metaDescription: string
  hero: { line1: string; line2: string; intro: string; phoneLead?: string; photo: SeoImage }
  local: { eyebrow: string; heading: string; text: string; links: string }
  services: { eyebrow: string; heading: string; items: { label: string; href: string; desc: string; icon: string }[] }
  why: { eyebrow: string; heading: string; items: { title: string; desc: string }[] }
  areas: { eyebrow: string; heading: string; intro: string; list: string[]; outro: string }
  jobs: { eyebrow: string; heading: string; photos: SeoImage[] }
  faqEyebrow: string
  faqs: Faq[]
  cta: { eyebrow: string; heading: string; highlight: string; text: string; button: string }
}

type Photo = SeoImage & { caption?: string }

export interface AboutContent {
  metaTitle: string
  metaDescription: string
  hero: { eyebrow: string; line1: string; highlight: string; intro: string; photo: SeoImage }
  story: { eyebrow: string; heading: string; highlight: string; paragraphs: string[]; photo: SeoImage }
  values: { eyebrow: string; heading: string; items: { icon: string; title: string; text: string; photo: SeoImage }[] }
  process: { eyebrow: string; heading: string; intro: string; included: string[]; steps: { title: string; text: string }[] }
  gallery: { eyebrow: string; heading: string; photos: Photo[] }
  close: { heading: string; text: string }
}

export interface PricingContent {
  metaTitle: string
  metaDescription: string
  keywords: string[]
  intro: string
  estimate: { eyebrow: string; heading: string }
  bill: { eyebrow: string; heading: string }
  includedSection: { eyebrow: string; heading: string; items: string[] }
  faqHeading: string
  faqs: Faq[]
  close: { heading: string; text: string }
}

export interface ReviewsContent {
  metaTitle: string
  metaDescription: string
  eyebrow: string
  line1: string
  highlight: string
  intro: string
  ask: { heading: string; text: string }
}

export interface HomeContent {
  metaTitle: string
  metaDescription: string
  hero: { line1: string; highlight: string; intro: string }
  crew: { heading: string; text: string }
  services: { heading: string; text: string }
  price: { headingLine1: string; headingLine2: string; text: string }
  steps: { heading: string; items: { title: string; text: string }[] }
  areas: { heading: string }
  close: { heading: string; highlight: string; text: string }
}

/** Every one-off page's content, by page name, with the layout it uses */
export interface PageContents {
  burnaby: BurnabyContent
  about: AboutContent
  pricing: PricingContent
  reviews: ReviewsContent
  home: HomeContent
}

export type PageName = keyof PageContents

const getPages = cachedCollection('pages', () =>
  Object.fromEntries(readCollection<{ _template: string }>('pages').map(p => [p.slug, p])) as Record<string, unknown>)

export function getPage<N extends PageName>(name: N): PageContents[N] {
  const page = getPages()[name]
  if (!page) throw new Error(`Missing content file content/pages/${name}.json`)
  return page as PageContents[N]
}

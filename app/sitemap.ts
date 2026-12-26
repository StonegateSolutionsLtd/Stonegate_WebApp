import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/seo/site'
import { templateCities } from '@/lib/seo/cities'
import { publishedGuides, guidePath } from '@/lib/guides'
import { getLandingPages } from '@/lib/landing'
import { getServices, isCustomService } from '@/lib/moving-services'

/**
 * The date each page's content last changed in a way a reader would notice (YYYY-MM-DD).
 * Google only trusts lastmod when it tracks real edits, so it is never the build or request time:
 * when you substantively change a page (prices, crews, copy, FAQs, links in the text), update its date here.
 * Layout-only tweaks and site-wide footer/menu changes do not count.
 */
const PAGES: [path: string, updated: string][] = [
  ['', '2026-11-09'],
  ['/moving', '2026-11-09'],
  ['/residential-moving', '2026-11-09'],
  ['/commercial-moving', '2026-11-09'],
  ['/office-moving', '2026-11-09'],
  ['/packing-services', '2026-11-08'],
  ['/apartment-moving', '2026-11-09'],
  ['/long-distance-moving', '2026-11-08'],
  ['/senior-moving', '2026-11-08'],
  ['/specialty-moving', '2026-11-08'],
  ['/pricing/moving', '2026-11-08'],
  ['/locations', '2026-11-02'],
  ['/about', '2026-11-08'],
  ['/reviews', '2026-11-09'],
  ['/order', '2026-11-02'],
  ['/burnaby-movers', '2026-11-09'],
]

/** All city pages share one template and one data file (lib/seo/cities.ts), so they share a date */
const CITY_PAGES_UPDATED = '2026-11-17'

/** Only loc and lastmod: Google ignores priority and changefreq */
export default function sitemap(): MetadataRoute.Sitemap {
  const guides = publishedGuides()
  const guidesUpdated = guides.map(g => g.updated).sort().at(-1)
  return [
    ...PAGES.map(([path, updated]) => ({ url: `${SITE_URL}${path}`, lastModified: updated })),
    ...templateCities().map(c => ({ url: `${SITE_URL}/locations/${c.slug}`, lastModified: CITY_PAGES_UPDATED })),
    // The guides index changes when a guide is added or updated; each guide carries its own last substantive update; drafts stay out
    ...(guidesUpdated ? [{ url: `${SITE_URL}/guides`, lastModified: guidesUpdated }] : []),
    ...guides.map(g => ({ url: `${SITE_URL}${guidePath(g)}`, lastModified: g.updated })),
    // Services created in the CMS (the 9 originals are listed above with their dates)
    ...getServices().filter(s => isCustomService(s.slug)).map(s => ({ url: `${SITE_URL}${s.path}`, ...(s.updated ? { lastModified: s.updated } : {}) })),
    // Landing pages made in the CMS, each with its own last substantive update; drafts stay out
    ...getLandingPages().filter(p => !p.draft).map(p => ({ url: `${SITE_URL}/${p.slug}`, lastModified: p.updated })),
  ]
}

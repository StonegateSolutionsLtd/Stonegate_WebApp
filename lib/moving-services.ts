import { cachedCollection, readDoc } from './content'

export interface ServicePhoto {
  src: string
  alt: string
  /** CSS object-position */
  pos?: string
  /** CSS brightness() for photos taken in low light, e.g. 1.4 */
  brightness?: number
  /** A bright, sunny photo: the hero darkens more behind the headline so the text stays readable */
  bright?: boolean
}

export interface MovingService {
  slug: 'local' | 'residential' | 'commercial' | 'office' | 'packing' | 'apartment' | 'long-distance' | 'senior' | 'specialty'
  path: string
  /** Short name used in links and the services list */
  name: string
  metaTitle: string
  metaDescription: string
  /** Hero headline: white line, then the orange line under the divider */
  heading: [string, string]
  /** Hero divider text; 'METRO VANCOUVER' when not set */
  divider?: string
  /** The divider is part of the H1 wording, e.g. 'Movers in' between 'House & Residential' and 'Vancouver' */
  dividerInH1?: boolean
  /** Where the service runs, for the structured data; Metro Vancouver when not set */
  areaServed?: string[]
  /** 'quote': priced per move instead of by the hour, so the page shows these points in place of the hourly rates */
  quotePoints?: string[]
  heroPhoto: ServicePhoto
  /** Optional different hero photo for desktop (lg and up) */
  heroPhotoDesktop?: ServicePhoto
  intro: string
  /** Card shown wherever the moving services are listed (homepage, other service pages) */
  cardText: string
  cardPhoto: ServicePhoto
  includedHeading: string
  included: { id?: string; title: string; text: string }[]
  /** Each step shows a photo, or a round illustration on white */
  steps: { verb: string; text: string; photo?: ServicePhoto; illustration?: ServicePhoto }[]
  priceNote: string
  faqHeading: string
  faqs: { q: string; a: string }[]
  listPhoto: ServicePhoto
  /** A short section that links to the most related pages in context; links are written inline as [text](/path) */
  related: { heading: string; text: string }
  /** The 3-4 other services shown under "We can also help with" */
  relatedServices: MovingService['slug'][]
  /** The 4-5 most relevant city slugs; every city stays linked from the menu, the footer and /locations */
  cities: string[]
}

export const RATE_TEXT = '3-hour minimum. A one-time flat travel fee, explained before you book. Prices plus GST.'

/** Each service has its own route file, so the set of services is fixed here; their content is in content/services/<slug>.json */
export const SERVICE_PATHS: Record<MovingService['slug'], string> = {
  local: '/moving',
  residential: '/residential-moving',
  commercial: '/commercial-moving',
  office: '/office-moving',
  packing: '/packing-services',
  apartment: '/apartment-moving',
  'long-distance': '/long-distance-moving',
  senior: '/senior-moving',
  specialty: '/specialty-moving',
}

/** A service as stored in content/services/<slug>.json */
export type StoredService = Omit<MovingService, 'slug' | 'path' | 'heading'> & { heading: { line1: string; line2: string }; order?: number }

/** Turns a stored service into what the page renders (also used by the CMS live preview for unsaved edits) */
export function serviceFromStored(slug: MovingService['slug'], stored: StoredService): MovingService {
  const { heading, ...rest } = stored
  delete rest.order
  return { slug, path: SERVICE_PATHS[slug], ...rest, heading: [heading?.line1 ?? '', heading?.line2 ?? ''] } as MovingService
}

function loadService(slug: MovingService['slug']) {
  const stored = readDoc<StoredService>('services', slug)
  return { order: stored.order ?? 1000, service: serviceFromStored(slug, stored) }
}

/** All moving services, in their display order */
export const getServices = cachedCollection('services', (): MovingService[] =>
  (Object.keys(SERVICE_PATHS) as MovingService['slug'][])
    .map(loadService)
    .sort((a, b) => a.order - b.order)
    .map(x => x.service))

export function getService(slug: MovingService['slug']): MovingService {
  return getServices().find(s => s.slug === slug)!
}

/** Real Google reviews about moves, newest first. The homepage, Burnaby page, service pages and /order all use this list */
export const MOVING_REVIEWS = [
  {
    name: 'Diana K',
    text: 'Great service. The guys were super punctual, careful and got things done at a very reasonable time. Would recommend!',
  },
  {
    name: 'Chanvi Kotak',
    text: "Ricardo and Dae'jhun (DJ) were very efficient. Extremely quick and super helpful. Made our move easy.",
  },
  {
    name: 'Arista Maharjan',
    text: 'We had a great experience with this moving company! The team was friendly, professional, and handled our belongings with care. They made the moving process smooth and stress-free. Everything went well, and we really appreciate their help. Highly recommend their service!',
  },
  {
    name: 'Sana Hamid',
    text: 'I had a very good experience with Stonegate Moving. They moved stuff for us from multiple locations on the same day, working 15 hours straight! Very courteous and skilled. Would be happy to use their services again.',
  },
  {
    name: 'Le Cao Huy',
    text: 'I had a fantastic experience with Stonegate Moving Solutions. The crew arrived on time, worked efficiently, and treated my furniture and boxes with care. They were friendly, professional, and made the entire moving process much easier than I expected. I would definitely use their services again and highly recommend them to anyone looking for reliable movers.',
  },
  {
    name: 'Tabitha Marie Geraghty',
    text: 'Amazing communication, pleasant and efficient service. These two movers who attended were kind and so helpful…',
  },
  {
    name: 'Fady Nasr',
    text: "Great experience with Stonegate. The team was professional, efficient, and careful with everything from start to finish. They showed up prepared, handled the move smoothly, and made the whole process much less stressful. Communication was clear, the service felt reliable, and I'd definitely recommend them to anyone looking for movers.",
  },
  {
    name: 'Amirali Nasrinpay',
    text: 'The stonegate solution is the best moving company in the whole of Vancouver. They came on time picked my items and safely put them to the other location i needed them to it. They have one of the strongest times in Vancouver, very respect…',
  },
  {
    name: 'Aryan Kapoor',
    text: 'Really happy with the service. The guys were on time, worked quickly, and took good care of my stuff. The whole move went smoothly and they made the process a lot less stressful. Would definitely use them again!',
  },
]

/** The moving services as cards, linking to their pages: all of them (minus `except`), or only `only`, in that order */
export function movingServiceCards(except?: MovingService['slug'], only?: MovingService['slug'][]) {
  const list = only ? only.map(getService) : getServices().filter(o => o.slug !== except)
  return list.map(o => ({
    href: o.path,
    kind: 'Moving' as const,
    name: o.name,
    text: o.cardText,
    image: o.cardPhoto,
  }))
}

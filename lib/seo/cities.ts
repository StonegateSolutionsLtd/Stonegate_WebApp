import type { Faq, SeoImage } from './site'
import { TRAVEL_RATE_PER_HOUR } from '@/lib/travel-fee-info'
import { cachedCollection, linkedSlugs, readCollection } from '@/lib/content'

export interface PhotoCredit {
  /** e.g. 'Leoboudv / Wikimedia Commons' */
  author: string
  license: string
  href: string
}

/** A real local photo of the city (not of our crew), shown with its credit */
export interface CityPhoto extends SeoImage {
  credit: PhotoCredit
}

/**
 * Typical weekday drive for our truck: out to this part of the city for a 9am start, and back after a 2pm finish.
 * Minutes from Mapbox driving-traffic predictions (checked 2026-11-17), so they include usual traffic.
 */
export interface CityTrip {
  area: string
  out: number
  back: number
  km: number
}

/** Something local to know before moving day, with the official page it comes from */
export interface AccessNote {
  title: string
  text: string
  source?: { label: string; href: string }
}

export interface City {
  slug: string
  name: string
  /** Set for cities that use dedicated standalone pages instead of the template */
  movingHref?: string
  title: string
  description: string
  keywords: string[]
  /** Hero headline when it should differ from "<name> / Movers" */
  heading?: [string, string]
  lead: string
  /** H2 of the "moving in this city" section, different on every page */
  movingHeading?: string
  /** Links to related pages are written inline as [text](/path) */
  moving: string
  /** The 3-4 moving services most relevant here, as service slugs */
  services: string[]
  localTip: { title: string; text: string }
  neighbourhoods: string[]
  faqs: Faq[]
  nearby: string[]
  photo?: CityPhoto
  trips?: CityTrip[]
  access?: AccessNote[]
  /** Only from our own job calendar; leave out when we have no real moves to point to */
  ourMoves?: string
}

/** Our travel fee for one trip: the truck's drive out and back at the travel rate, rounded to $5 */
export function travelFee(t: CityTrip) {
  return Math.round(((t.out + t.back) / 60) * TRAVEL_RATE_PER_HOUR / 5) * 5
}

/** "$90" or "$160 to $170" across the city's areas */
export function travelFeeRange(c: City) {
  const fees = (c.trips ?? []).map(travelFee)
  if (!fees.length) return null
  const lo = Math.min(...fees), hi = Math.max(...fees)
  return lo === hi ? `$${lo}` : `$${lo} to $${hi}`
}

/** Real crew and truck photos for the city page heroes, rotated so neighbouring pages differ. They are not taken in each city, so the alt text doesn't say so */
const HERO_PHOTOS: SeoImage[] = [
  { src: '/hero-truck-home-natural.jpg', alt: 'Stonegate moving truck parked in a customer\'s driveway', pos: 'center 60%' },
  { src: '/hero-left.jpg', alt: 'Stonegate moving truck on a residential street at dusk', brightness: 1.45 },
  { src: '/about/photo-3.jpg', alt: 'The Stonegate moving crew in front of their truck', pos: 'center 62%' },
]

/** City content lives in content/cities/<slug>.json (edited by hand or in TinaCMS); the file name is the slug */
/** A city as stored in content/cities/<slug>.json */
export type StoredCity = Omit<City, 'slug' | 'heading' | 'services' | 'nearby'> & {
  heading?: { line1: string; line2: string }
  services?: unknown
  nearby?: unknown
  order?: number
}

/** Turns a stored city into what the page renders (also used by the CMS live preview for unsaved edits) */
export function cityFromStored(slug: string, stored: StoredCity): City {
  const { heading, services, nearby, ...rest } = stored
  delete rest.order
  return {
    ...rest,
    slug,
    ...(heading ? { heading: [heading.line1, heading.line2] } : {}),
    services: linkedSlugs(services, 'service'),
    nearby: linkedSlugs(nearby, 'city'),
    // A city saved part-way through in the CMS may not have every list yet: the page always gets arrays
    keywords: rest.keywords ?? [],
    neighbourhoods: rest.neighbourhoods ?? [],
    faqs: rest.faqs ?? [],
  } as City
}

/** All cities, in their display order */
export const getCities = cachedCollection('cities', (): City[] => readCollection<StoredCity>('cities')
  .map(stored => ({ order: stored.order ?? 1000, city: cityFromStored(stored.slug, stored) }))
  .sort((a, b) => a.order - b.order)
  .map(x => x.city))

export function getCity(slug: string): City | undefined {
  return getCities().find(c => c.slug === slug)
}

/** Cities rendered by the /locations/[city] template */
export function templateCities(): City[] {
  return getCities().filter(c => !c.movingHref)
}

/** City pages are moving pages; Burnaby has its own standalone movers page */
export function cityHref(c: City) {
  return c.movingHref ?? `/locations/${c.slug}`
}

/** Best page for a city when the context is moving */
export function cityMovingHref(c: City) {
  return cityHref(c)
}

/** The city's own local photo (every template city has one) */
export function cityJobPhoto(c: City): CityPhoto | undefined {
  return c.photo
}

export function cityHeroPhoto(c: City): SeoImage {
  return HERO_PHOTOS[getCities().findIndex(x => x.slug === c.slug) % HERO_PHOTOS.length]
}

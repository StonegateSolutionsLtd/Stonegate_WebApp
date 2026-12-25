import { CONTACT_PHONES, CONTACT_EMAIL } from '@/lib/contact'
import { getCities } from './cities'

export const SITE_URL = 'https://www.stonegatemoving.com'
export const BUSINESS_NAME = 'Stonegate Moving Solutions'

export const PRIMARY_PHONE = CONTACT_PHONES[0]

/**
 * WorkSafeBC's approved wording for employers in good standing, to be used in this exact form only and only while true.
 * WorkSafeBC does not allow employers to use its logo, so this sentence is shown on its own.
 */
export const WORKSAFEBC_STATEMENT = 'Stonegate Moving Solutions is registered and in good standing with WorkSafeBC.'

import { MOVE_BOOK_HREF } from './links'
export { MOVE_BOOK_HREF }

export interface SeoImage {
  src: string
  alt: string
  /** CSS object-position, e.g. 'center 40%' */
  pos?: string
  /** CSS brightness() for photos taken in low light, e.g. 1.4 */
  brightness?: number
}

export interface Faq {
  q: string
  a: string
}

export interface Crumb {
  name: string
  href: string
}

const BUSINESS_ID = `${SITE_URL}/#business`

/** Official profiles of the business, listed as sameAs - add each social profile here once it exists */
export const BUSINESS_PROFILES = [
  'https://maps.app.goo.gl/ooQYs564eGP7JZbC6', // Google Business Profile
]

const MOVING_SERVICES_LD = [
  { name: 'Local Moving', path: '/moving' },
  { name: 'House & Residential Moving', path: '/residential-moving' },
  { name: 'Commercial Moving & Corporate Relocation', path: '/commercial-moving' },
  { name: 'Office Moving', path: '/office-moving' },
  { name: 'Packing Services', path: '/packing-services' },
  { name: 'Apartment & Condo Moving', path: '/apartment-moving' },
  { name: 'Long-Distance Moving', path: '/long-distance-moving' },
  { name: 'Senior Moving', path: '/senior-moving' },
  { name: 'Specialty Moving', path: '/specialty-moving' },
]

export const RATE_TERMS = 'Hourly rate plus GST, 3-hour minimum, plus a one-time flat-rate travel fee explained before booking.'

/** An hourly moving rate with its conditions, so the price never reads as a complete flat price */
export function hourlyOfferLd(name: string, rate: number) {
  return {
    '@type': 'Offer',
    name,
    description: `${name}: $${rate}/hr. ${RATE_TERMS}`,
    priceCurrency: 'CAD',
    priceSpecification: {
      '@type': 'UnitPriceSpecification',
      price: rate,
      priceCurrency: 'CAD',
      unitCode: 'HUR',
      unitText: 'per hour',
      valueAddedTaxIncluded: false,
      eligibleQuantity: { '@type': 'QuantitativeValue', minValue: 3, unitCode: 'HUR' },
    },
  }
}

/** The business itself - rendered once on every page (root layout); other pages point to it through providerLd */
export const businessLd = {
  '@type': 'MovingCompany',
  '@id': BUSINESS_ID,
  name: BUSINESS_NAME,
  alternateName: 'Stonegate Moving',
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  image: `${SITE_URL}/truck.png`,
  description: 'Local moving company in Metro Vancouver, BC. Apartment, condo, house and commercial moves and packing, with 2 movers and a truck from $130/hr + GST or 3 movers with a 16\' truck from $170/hr + GST.',
  telephone: `+${PRIMARY_PHONE.replace(/\D/g, '')}`,
  email: CONTACT_EMAIL,
  priceRange: '$130-$170/hr + GST',
  currenciesAccepted: 'CAD',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '2186 Gilmore Ave',
    addressLocality: 'Burnaby',
    addressRegion: 'BC',
    postalCode: 'V5C 0N7',
    addressCountry: 'CA',
  },
  // Building location (OpenStreetMap, 2186 Gilmore Ave, Burnaby); 5 decimals is about 1 m
  geo: { '@type': 'GeoCoordinates', latitude: 49.26526, longitude: -123.01379 },
  // Open every day of the week, weekends included (confirmed by the owner 2026-11-09)
  openingHoursSpecification: [{
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: '06:00',
    closes: '22:00',
  }],
  // A getter, so the list follows the city content files (JSON.stringify reads it like a plain property)
  get areaServed() {
    return [
      { '@type': 'AdministrativeArea', name: 'Metro Vancouver' },
      ...getCities().map(c => ({ '@type': 'City', name: `${c.name}, BC` })),
    ]
  },
  sameAs: BUSINESS_PROFILES,
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Moving Services',
    itemListElement: MOVING_SERVICES_LD.map(s => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name: s.name, serviceType: s.name, url: `${SITE_URL}${s.path}`, provider: { '@id': BUSINESS_ID } },
    })),
  },
  // Where an assistant or browser agent should send someone who wants a quote
  potentialAction: {
    '@type': 'ReserveAction',
    name: 'Request a free moving estimate',
    target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}${MOVE_BOOK_HREF}`, actionPlatform: ['https://schema.org/DesktopWebPlatform', 'https://schema.org/MobileWebPlatform'] },
  },
  makesOffer: [
    hourlyOfferLd('2 movers with a truck', 130),
    hourlyOfferLd("3 movers with a 16' truck", 170),
  ],
}

export const websiteLd = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: BUSINESS_NAME,
  url: SITE_URL,
  inLanguage: 'en-CA',
  publisher: { '@id': BUSINESS_ID },
}

/** Points a page's Service at the business defined in the root layout */
export const providerLd = {
  '@type': 'MovingCompany',
  '@id': BUSINESS_ID,
  name: BUSINESS_NAME,
  url: SITE_URL,
  telephone: businessLd.telephone,
}

export function breadcrumbLd(crumbs: Crumb[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: `${SITE_URL}${c.href === '/' ? '' : c.href}`,
    })),
  }
}

export function faqLd(faqs: Faq[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map(f => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }
}

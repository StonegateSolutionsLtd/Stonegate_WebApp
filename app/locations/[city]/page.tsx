import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { MapPin, Lightbulb, ArrowRight, Truck, ExternalLink } from 'lucide-react'
import Navbar from '@/components/landing/Navbar'
import Footer from '@/components/landing/Footer'
import FadeIn from '@/components/landing/FadeIn'
import ServicesCarousel from '@/components/landing/ServicesCarousel'
import StickyCallBar from '@/components/landing/StickyCallBar'
import { JsonLd, Breadcrumbs } from '@/components/seo/SeoBlocks'
import { PhoneLink, PhoneNumber } from '@/components/PhoneNumber'
import {
  MovingHero, MovingPriceBlock, MovingReviews, MovingFaq, MovingClose, CityPills,
  GREEN, INK, MUTED, CREAM, LINE, eyebrow, sectionWrap,
} from '@/components/moving/MovingSections'
import { CARD, ORANGE, h2Size, h2Small, btnPrimary, btnOutline, Intro } from '@/components/brand'
import { TEMPLATE_CITIES, CITY_BY_SLUG, cityJobPhoto, cityHeroPhoto, cityHref, travelFee, travelFeeRange } from '@/lib/seo/cities'
import { TRAVEL_RATE_PER_HOUR } from '@/lib/travel-fee-info'
import { movingServiceCards } from '@/lib/moving-services'
import LinkedText from '@/components/moving/LinkedText'
import { SITE_URL, MOVE_BOOK_HREF, providerLd, breadcrumbLd, faqLd, type Faq } from '@/lib/seo/site'

export const dynamicParams = false

export function generateStaticParams() {
  return TEMPLATE_CITIES.map(c => ({ city: c.slug }))
}

export async function generateMetadata({ params }: PageProps<'/locations/[city]'>): Promise<Metadata> {
  const { city: slug } = await params
  const city = CITY_BY_SLUG.get(slug)
  if (!city || city.movingHref) return {}
  const url = `${SITE_URL}/locations/${slug}`
  return {
    title: { absolute: `${city.title} | Stonegate` },
    description: city.description,
    keywords: city.keywords,
    alternates: { canonical: url },
    openGraph: { type: 'website', url, title: city.title, description: city.description, images: [{ url: '/stonegate-mascot.png', alt: `Stonegate movers in ${city.name}` }] },
  }
}

export default async function CityPage({ params }: PageProps<'/locations/[city]'>) {
  const { city: slug } = await params
  const city = CITY_BY_SLUG.get(slug)
  if (!city || city.movingHref) notFound()

  const detail = cityJobPhoto(city)
  const nearby = city.nearby.map(s => CITY_BY_SLUG.get(s)!).filter(Boolean)
  const services = movingServiceCards(undefined, city.services)
  const feeRange = travelFeeRange(city)
  const faqs: Faq[] = [
    ...city.faqs,
    {
      q: `How much do movers cost in ${city.name}?`,
      a: `Moving is $130/hr + GST for 2 movers and a fully-equipped truck, or $170/hr + GST for 3 movers with a 16' truck, with a 3-hour minimum.${feeRange ? ` For a move within ${city.name}, the one-time travel fee is about ${feeRange}, based on the truck's drive to you and back.` : ' A one-time travel fee covers the truck\'s drive to you and back.'} We confirm the exact fee from your addresses before you book.`,
    },
  ]
  const crumbs = [
    { name: 'Home', href: '/' },
    { name: 'Locations', href: '/locations' },
    { name: city.name, href: `/locations/${city.slug}` },
  ]

  return (
    <div className="flex flex-col min-h-screen" style={{ backgroundColor: CREAM }}>
      <JsonLd graph={[
        {
          '@type': 'Service',
          name: `Moving Services in ${city.name}, BC`,
          serviceType: 'Moving',
          description: city.description,
          url: `${SITE_URL}/locations/${city.slug}`,
          provider: providerLd,
          areaServed: {
            '@type': 'City',
            name: city.name,
            containedInPlace: { '@type': 'AdministrativeArea', name: 'Metro Vancouver' },
          },
        },
        breadcrumbLd(crumbs),
        faqLd(faqs),
      ]} />
      <Navbar />

      <main className="flex-1">
        <MovingHero
          heading={city.heading ?? [city.name, 'Movers']}
          divider={city.slug === 'vancouver' ? 'BRITISH COLUMBIA' : 'METRO VANCOUVER'}
          intro={city.lead}
          photo={cityHeroPhoto(city)}
        />
        <Breadcrumbs crumbs={crumbs} />

        {/* Moving in this city */}
        <section id="moving" style={{ backgroundColor: CREAM, scrollMarginTop: '80px' }}>
          <div className={`${sectionWrap} pt-8 pb-10 lg:pb-14 grid md:grid-cols-2 gap-10 lg:gap-14 items-center`}>
            <FadeIn className="order-2 md:order-1">
              {detail && (
                <figure>
                  <div className="relative rounded-[4px] sg-leaf overflow-hidden h-[360px] md:h-[580px]" style={{ backgroundColor: LINE }}>
                    <Image src={detail.src} alt={detail.alt} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" style={{ objectPosition: detail.pos ?? 'center' }} />
                  </div>
                  <figcaption className="mt-2.5 text-xs" style={{ color: MUTED }}>
                    {detail.alt}. Photo: <a href={detail.credit.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:opacity-70">{detail.credit.author}</a> ({detail.credit.license})
                  </figcaption>
                </figure>
              )}
            </FadeIn>
            <FadeIn delay={120} className="order-1 md:order-2">
              <div>
                <p className={eyebrow} style={{ color: GREEN }}>Moving in {city.name}</p>
                <h2 className={`${h2Size} mb-5`} style={{ color: INK }}>
                  {city.movingHeading ?? `Movers in ${city.name}`}
                </h2>
                <p className="text-base sm:text-lg leading-relaxed mb-5 [&_a]:font-bold [&_a]:text-[#3D142B] [&_a]:underline [&_a]:underline-offset-4" style={{ color: MUTED }}><LinkedText text={city.moving} /></p>
                {city.ourMoves && (
                  <p className="text-[15px] leading-relaxed mb-8 rounded-[4px] p-5" style={{ backgroundColor: CARD, color: INK }}>
                    <span><strong>From our job calendar:</strong> {city.ourMoves}</span>
                  </p>
                )}
                {!city.ourMoves && <div className="mb-3" />}
                <ul className="grid sm:grid-cols-2 gap-2.5 mb-8">
                  {services.map(s => (
                    <li key={s.href}>
                      <Link href={s.href} className="h-full flex items-center justify-between gap-3 rounded-[4px] px-4 py-3 font-bold text-[15px] leading-snug transition-colors hover:bg-[#F1E4D5]" style={{ backgroundColor: CARD, color: INK }}>
                        {s.name} in {city.name}
                        <ArrowRight size={15} className="shrink-0" style={{ color: GREEN }} aria-hidden />
                      </Link>
                    </li>
                  ))}
                  <li className="sm:col-span-2 pt-1">
                    <Link href="/moving" className="inline-flex items-center gap-2 font-bold" style={{ color: GREEN }}>
                      All moving services <ArrowRight size={14} aria-hidden />
                    </Link>
                  </li>
                </ul>
                <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
                  <Link href={MOVE_BOOK_HREF} className={btnPrimary} style={{ backgroundColor: GREEN, color: CREAM }}>
                    Check Moving Availability <ArrowRight size={18} aria-hidden />
                  </Link>
                  <PhoneLink className={btnOutline} style={{ color: GREEN, fontVariantNumeric: 'lining-nums tabular-nums' }}>
                    Call <PhoneNumber />
                  </PhoneLink>
                </div>
              </div>
            </FadeIn>
          </div>
        </section>

        {/* Getting there: drive time, travel fee and local rules */}
        {city.trips?.length || city.access?.length ? (
          <section style={{ backgroundColor: CREAM }}>
            <div className={`${sectionWrap} py-6 lg:py-10`}>
            <div className="rounded-[4px] sg-leaf p-6 sm:p-10 lg:p-12 grid lg:grid-cols-[1fr_1.15fr] gap-10 lg:gap-14 items-start" style={{ backgroundColor: CARD }}>
              {city.trips?.length ? (
                <FadeIn>
                  <p className={eyebrow} style={{ color: GREEN }}>Getting to {city.name}</p>
                  <h2 className={`${h2Small} mb-3`} style={{ color: INK }}>How Far Our Truck Drives, and the Travel Fee</h2>
                  <p className="text-base leading-relaxed mb-7" style={{ color: MUTED }}>
                    The travel fee covers the truck&apos;s drive from where it parks to your pickup, and from your drop-off back, at ${TRAVEL_RATE_PER_HOUR}/hr of driving. Times are typical weekday traffic for a 9 am start and a 2 pm finish.
                  </p>
                  <div className="rounded-[4px] overflow-hidden" style={{ backgroundColor: '#FFFFFF' }}>
                    <table className="w-full text-left text-[15px]">
                      <thead>
                        <tr style={{ backgroundColor: GREEN, color: CREAM }}>
                          <th scope="col" className="px-4 sm:px-5 py-3 font-extrabold">Area</th>
                          <th scope="col" className="px-2 py-3 font-extrabold">Drive there</th>
                          <th scope="col" className="px-2 py-3 font-extrabold">Drive back</th>
                          <th scope="col" className="px-4 sm:px-5 py-3 font-extrabold text-right">Travel fee</th>
                        </tr>
                      </thead>
                      <tbody>
                        {city.trips.map(t => (
                          <tr key={t.area} style={{ borderTop: `1px solid ${LINE}`, color: INK }}>
                            <th scope="row" className="px-4 sm:px-5 py-3.5 font-bold">{t.area}<span className="block text-xs font-medium" style={{ color: MUTED }}>{t.km} km away</span></th>
                            <td className="px-2 py-3.5" style={{ color: MUTED }}>~{t.out} min</td>
                            <td className="px-2 py-3.5" style={{ color: MUTED }}>~{t.back} min</td>
                            <td className="px-4 sm:px-5 py-3.5 text-right font-display text-[17px]" style={{ color: GREEN }}>~${travelFee(t)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="mt-4 flex gap-2 text-sm leading-relaxed" style={{ color: MUTED }}>
                    <Truck size={17} className="shrink-0 mt-0.5" style={{ color: GREEN }} aria-hidden />
                    For a move within {city.name}. Moving to another city? The drive back starts from your drop-off instead. We confirm the exact fee from your addresses before you book.
                  </p>
                </FadeIn>
              ) : <div />}
              {city.access?.length ? (
                <FadeIn delay={120}>
                  <p className={eyebrow} style={{ color: GREEN }}>Before moving day</p>
                  <h2 className={`${h2Small} mb-6`} style={{ color: INK }}>Local Rules and Access in {city.name}</h2>
                  <ul className="flex flex-col gap-4">
                    {city.access.map(n => (
                      <li key={n.title} className="rounded-[4px] p-6" style={{ backgroundColor: '#FFFFFF' }}>
                        <h3 className="text-lg font-extrabold tracking-tight mb-2" style={{ color: INK }}>{n.title}</h3>
                        <p className="text-[15px] leading-relaxed" style={{ color: MUTED }}>{n.text}</p>
                        {n.source && (
                          <a href={n.source.href} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold underline underline-offset-2 hover:opacity-70" style={{ color: GREEN }}>
                            {n.source.label} <ExternalLink size={13} aria-hidden />
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </FadeIn>
              ) : null}
            </div>
            </div>
          </section>
        ) : null}

        {/* Neighbourhoods and the local tip */}
        <section style={{ backgroundColor: CREAM }}>
          <div className={`${sectionWrap} py-8 lg:py-12 grid lg:grid-cols-[1.4fr_1fr] gap-10 lg:gap-14 items-start`}>
            <FadeIn>
              <p className={eyebrow} style={{ color: GREEN }}>Where we move</p>
              <h2 className={`${h2Size} mb-3`} style={{ color: INK }}>{city.name} Neighbourhoods We Serve</h2>
              <p className="text-base leading-relaxed mb-8" style={{ color: MUTED }}>Moving across all of {city.name}, including:</p>
              <ul className="flex flex-wrap gap-2.5">
                {city.neighbourhoods.map(n => (
                  <li key={n} className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-[15px] font-semibold" style={{ backgroundColor: CARD, color: INK }}>
                    <MapPin size={13} style={{ color: GREEN }} aria-hidden /> {n}
                  </li>
                ))}
              </ul>
            </FadeIn>
            <FadeIn delay={120}>
              <div className="sg-gold rounded-[4px] p-7 sm:p-8" style={{ backgroundColor: ORANGE, color: '#241E23' }}>
                <span className="w-11 h-11 rounded-full flex items-center justify-center mb-5" style={{ backgroundColor: CREAM }}>
                  <Lightbulb size={20} style={{ color: '#3D142B' }} aria-hidden />
                </span>
                <p className="mb-2 text-[14px] font-bold" style={{ color: 'rgba(255,255,255,0.85)' }}>Local tip</p>
                <h3 className="font-display text-[22px] leading-snug mb-3">{city.localTip.title}</h3>
                <p className="text-base leading-relaxed" style={{ color: 'rgba(255,255,255,0.92)' }}>{city.localTip.text}</p>
              </div>
            </FadeIn>
          </div>
        </section>

                <MovingPriceBlock note={`2 movers and a truck from $130/hr + GST, or 3 movers with a 16' truck from $170/hr + GST. 3-hour minimum${feeRange ? `, plus a travel fee of about ${feeRange} for a move within ${city.name}` : ''}. No hidden fees.`} />

        <MovingReviews />

        <MovingFaq heading={`${city.name} Moving FAQ`} faqs={faqs} />

        {/* Moving services */}
        <section className="pb-8 lg:pb-12" style={{ backgroundColor: CREAM }}>
          <div className={`${sectionWrap} pt-8 lg:pt-12`}>
            <FadeIn><Intro kicker="Moving services" title={`How We Can Help in ${city.name}`} className="!mb-5" /></FadeIn>
          </div>
          <ServicesCarousel cards={services} label="Moving services" />
        </section>

        {/* Nearby and other cities */}
        <section style={{ backgroundColor: CREAM }}>
          <div className={`${sectionWrap} py-8 lg:py-12 flex flex-col gap-6 items-center text-center [&_ul]:justify-center`}>
            {nearby.length > 0 && (
              <FadeIn>
                <p className={eyebrow} style={{ color: GREEN }}>Nearby</p>
                <h2 className={`${h2Size} mb-6`} style={{ color: INK }}>Also Serving Near {city.name}</h2>
                <CityPills links={nearby.map(n => ({ href: cityHref(n), label: `${n.name} Movers` }))} />
              </FadeIn>
            )}
            <FadeIn>
              <Link href="/locations" className="inline-flex items-center gap-2 font-bold" style={{ color: GREEN }}>
                All Metro Vancouver service areas <ArrowRight size={14} aria-hidden />
              </Link>
            </FadeIn>
          </div>
        </section>

        <MovingClose heading={`Moving in ${city.name}?`} text="Pick a day and time online in a couple of minutes, or call and we will book it with you." />
      </main>

      <Footer />
      <StickyCallBar watchId="booking-start" quoteHref={MOVE_BOOK_HREF} />
    </div>
  )
}

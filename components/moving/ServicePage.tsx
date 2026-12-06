import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import Navbar from '@/components/landing/Navbar'
import Footer from '@/components/landing/Footer'
import FadeIn from '@/components/landing/FadeIn'
import ServicesCarousel from '@/components/landing/ServicesCarousel'
import StickyCallBar from '@/components/landing/StickyCallBar'
import { JsonLd } from '@/components/seo/SeoBlocks'
import { PhoneLink, PhoneNumber } from '@/components/PhoneNumber'
import { SITE_URL, MOVE_BOOK_HREF, providerLd, faqLd } from '@/lib/seo/site'
import { CITY_BY_SLUG, cityHref } from '@/lib/seo/cities'
import { movingServiceCards, type MovingService } from '@/lib/moving-services'
import LinkedText from './LinkedText'
import { MovingHero, MovingPriceBlock, MovingReviews, MovingFaq, MovingClose, CityPills, GREEN, INK, MUTED, CREAM, BAND, LINE, eyebrow, sectionWrap } from './MovingSections'
import { CARD, LAVENDER, ORANGE, h2Size, h2Small, btnPrimary, btnOutline, Intro } from '@/components/brand'

export default function ServicePage({ service }: { service: MovingService }) {
  const otherCards = movingServiceCards(service.slug, service.relatedServices)
  const cities = service.cities.map(s => CITY_BY_SLUG.get(s)!).filter(Boolean)

  return (
    <div className="flex flex-col min-h-screen" style={{ backgroundColor: CREAM }}>
      <JsonLd graph={[
        {
          '@type': 'Service',
          name: service.name,
          serviceType: 'Moving',
          description: service.metaDescription,
          url: `${SITE_URL}${service.path}`,
          provider: providerLd,
          areaServed: (service.areaServed ?? ['Metro Vancouver']).map(name => ({ '@type': 'AdministrativeArea', name })),
        },
        faqLd(service.faqs),
      ]} />
      <Navbar />

      <main className="flex-1">

        <MovingHero heading={service.heading} divider={service.divider} dividerInH1={service.dividerInH1} intro={service.intro} photo={service.heroPhoto} desktopPhoto={service.heroPhotoDesktop} />

        {/* What this service includes: a lavender panel with the photo filling one side */}
        <section style={{ backgroundColor: CREAM }}>
          <div className={`${sectionWrap} pt-2 pb-6 lg:pt-6 lg:pb-10`}>
            <div className="rounded-[22px] md:rounded-[24px] overflow-hidden grid grid-cols-[minmax(0,1fr)] md:grid-cols-[0.9fr_1.1fr]" style={{ backgroundColor: CARD }}>
              {/* Phones: an inset photo with its own rounded corners, like the homepage crew card. Desktop: filling the left side */}
              <div className="relative order-2 md:order-1 mx-3 mb-3 md:m-0 rounded-[16px] md:rounded-none overflow-hidden aspect-[5/4] md:aspect-auto md:min-h-[380px]" style={{ backgroundColor: LINE }}>
                <Image src={service.listPhoto.src} alt={service.listPhoto.alt} fill sizes="(max-width: 768px) 100vw, 520px" className="object-cover" style={{ objectPosition: service.listPhoto.pos ?? 'center' }} />
              </div>
              <FadeIn className="order-1 md:order-2 px-5 sm:px-10 lg:px-11 py-7 sm:py-12 md:py-9 self-center">
                <p className={eyebrow} style={{ color: GREEN }}>{service.name}</p>
                <h2 className={`${h2Size} md:text-[clamp(1.5rem,2.2vw,2rem)] mb-4 md:mb-3`} style={{ color: INK }}>{service.includedHeading}</h2>
                <ul className="mb-8 md:mb-6">
                  {service.included.map((item, n) => (
                    <li key={item.title} id={item.id} className="py-4 md:py-3" style={{ scrollMarginTop: '96px', borderTop: n ? '1px solid rgba(67,24,88,0.14)' : undefined }}>
                      <p className="font-display text-[18px] md:text-[17px]" style={{ color: INK }}>{item.title}</p>
                      <p className="mt-1 text-[15px] sm:text-base md:text-[15px] leading-relaxed" style={{ color: MUTED }}>{item.text}</p>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
                  <Link href={MOVE_BOOK_HREF} className={`${btnPrimary} md:min-h-[46px] md:px-5 md:text-[14px]`} style={{ backgroundColor: GREEN, color: CREAM }}>
                    Check Moving Availability <ArrowRight size={18} aria-hidden />
                  </Link>
                  <PhoneLink className={`${btnOutline} md:min-h-[46px] md:px-5 md:text-[14px]`} style={{ color: GREEN, fontVariantNumeric: 'lining-nums tabular-nums' }}>
                    Call <PhoneNumber />
                  </PhoneLink>
                </div>
              </FadeIn>
            </div>
          </div>
        </section>

        {/* How the move runs: photo cards with a numbered purple chip */}
        <section style={{ backgroundColor: BAND }}>
          <div className={`${sectionWrap} pt-10 lg:pt-14`}>
            <FadeIn><Intro kicker="How it works" title="Your Move, Step by Step" /></FadeIn>
          </div>
          <ol className="flex lg:grid lg:grid-cols-4 gap-4 lg:gap-5 overflow-x-auto snap-x snap-mandatory px-5 sm:px-6 pb-10 lg:pb-14 scroll-px-5 max-w-6xl 3xl:max-w-7xl mx-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {service.steps.map((step, i) => (
              <li key={step.verb} className="snap-start shrink-0 w-[74vw] max-w-[300px] lg:w-auto lg:max-w-none">
                <FadeIn delay={i * 90} className="h-full">
                  <div className="h-full rounded-[24px] overflow-hidden flex flex-col" style={{ backgroundColor: '#FFFFFF' }}>
                    <div className={`relative ${step.illustration ? 'aspect-square' : 'aspect-[4/3]'}`} style={{ backgroundColor: step.illustration ? '#FFFFFF' : LINE }}>
                      {step.illustration ? (
                        // Inset a little so the 520px artwork is never stretched past its own pixels
                        <Image src={step.illustration.src} alt={step.illustration.alt} fill quality={90} sizes="(max-width: 1024px) 66vw, 240px" className="object-contain p-[8%]" />
                      ) : step.photo && (
                        <Image src={step.photo.src} alt={step.photo.alt} fill sizes="(max-width: 1024px) 74vw, 280px" className="object-cover" style={{ objectPosition: step.photo.pos ?? 'center' }} />
                      )}
                    </div>
                    <div className="p-5 pt-4">
                      <div className="flex items-center gap-3 mb-1.5">
                        <span className="font-display w-8 h-8 rounded-full flex items-center justify-center text-[16px]" style={{ backgroundColor: i === service.steps.length - 1 ? GREEN : LAVENDER, color: i === service.steps.length - 1 ? CREAM : GREEN }} aria-hidden>{i + 1}</span>
                        <p className="font-extrabold text-[18px]" style={{ color: INK }}>{step.verb}</p>
                      </div>
                      <p className="text-[15px] leading-relaxed" style={{ color: MUTED }}>{step.text}</p>
                    </div>
                  </div>
                </FadeIn>
              </li>
            ))}
          </ol>
        </section>

        {/* Related pages, linked in context: a quiet text block with a purple rule */}
        <section style={{ backgroundColor: CREAM }}>
          <div className={`${sectionWrap} pt-10 pb-4 lg:pt-16 lg:pb-6`}>
            <FadeIn className="max-w-3xl mx-auto pl-5 sm:pl-7 py-1" style={{ borderLeft: `4px solid ${ORANGE}` }}>
              <h2 className={`${h2Small} mb-3`} style={{ color: INK }}>{service.related.heading}</h2>
              <p className="text-base sm:text-lg leading-relaxed [&_a]:font-bold [&_a]:text-[#431858] [&_a]:underline [&_a]:underline-offset-4" style={{ color: MUTED }}><LinkedText text={service.related.text} /></p>
            </FadeIn>
          </div>
        </section>

        <MovingPriceBlock note={service.priceNote} quotePoints={service.quotePoints} />

        <MovingReviews />

        <MovingFaq heading={service.faqHeading} faqs={service.faqs} mascot />

        {/* Other moving services */}
        <section className="pb-8 lg:pb-12" style={{ backgroundColor: BAND }}>
          <div className={`${sectionWrap} pt-8 lg:pt-12`}>
            <FadeIn><Intro kicker="More moving services" title="We Can Also Help With" className="!mb-5" /></FadeIn>
          </div>
          <ServicesCarousel cards={otherCards} label="Other moving services" />
        </section>

        {/* Service areas */}
        <section style={{ backgroundColor: CREAM }}>
          <div className={`${sectionWrap} py-8 lg:py-12 text-center`}>
            <FadeIn>
              <Intro kicker="Service areas" title="Movers Across Metro Vancouver" text="Pick your city to see local moving details." className="!mb-6" />
              <div className="flex justify-center [&_ul]:justify-center">
                <CityPills links={cities.map(c => ({ href: cityHref(c), label: `${c.name} Movers` }))} />
              </div>
              <Link href="/locations" className="inline-flex items-center gap-2 mt-6 font-bold" style={{ color: GREEN }}>
                All service areas <ArrowRight size={16} aria-hidden />
              </Link>
            </FadeIn>
          </div>
        </section>

        <MovingClose heading="Ready for your free estimate?" text={"Tell us what you're moving and when in about 2 minutes, or call and we will sort it out with you."} />
      </main>

      <Footer />
      <StickyCallBar watchId="booking-start" quoteHref={MOVE_BOOK_HREF} />
    </div>
  )
}

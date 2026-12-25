/**
 * The Burnaby movers page (/burnaby-movers). Text, photos and FAQs come from content/pages/burnaby.json
 * (editable in the CMS); prices in the structured data stay in code with the rest of the pricing.
 */
import Link from 'next/link'
import Image from 'next/image'
import Navbar from '@/components/landing/Navbar'
import Footer from '@/components/landing/Footer'
import { Button } from '@/components/ui/button'
import { PhoneLink, PhoneNumber } from '@/components/PhoneNumber'
import {
  Truck, Building2,
  Home, MapPin, ArrowRight,
  Warehouse, type LucideIcon,
} from 'lucide-react'
import FadeIn from '@/components/landing/FadeIn'
import LinkedText from '@/components/moving/LinkedText'
import { MovingHero, MovingReviews, eyebrow } from '@/components/moving/MovingSections'
import StickyCallBar from '@/components/landing/StickyCallBar'
import { HouseMark } from '@/components/brand'
import { SITE_URL, providerLd, hourlyOfferLd, faqLd } from '@/lib/seo/site'
import type { BurnabyContent } from '@/lib/pages'
import { JsonLd } from '@/components/seo/SeoBlocks'


const ICONS: Record<string, LucideIcon> = { building: Building2, home: Home, warehouse: Warehouse, truck: Truck }

const SERVICE_LD = {
  '@type': 'Service',
  serviceType: 'Moving Company',
  name: 'Burnaby Movers - Stonegate Moving Solutions',
  areaServed: {
    '@type': 'City',
    name: 'Burnaby',
    containedInPlace: { '@type': 'AdministrativeArea', name: 'Metro Vancouver' },
  },
  url: `${SITE_URL}/burnaby-movers`,
}

export default function BurnabyPage({ content: c }: { content: BurnabyContent }) {
  const serviceLd = {
    ...SERVICE_LD,
    provider: providerLd,
    offers: [
      hourlyOfferLd('2 movers with a truck', 130),
      hourlyOfferLd("3 movers with a 16' truck", 170),
    ],
  }
  return (
    <div className="flex flex-col min-h-screen" style={{ backgroundColor: '#FFFFFF' }}>
      <JsonLd graph={[serviceLd, faqLd(c.faqs)]} />
      <Navbar />

      <main className="flex-1">

        {/* Hero: the same layout as the service and city pages (photo and quote card together) */}
        <MovingHero
          heading={[c.hero.line1, c.hero.line2]}
          intro={c.hero.intro}
          phoneLead={c.hero.phoneLead}
          photo={c.hero.photo}
        />

        {/* Local Burnaby Moving Company */}
        <section>
          <div className="max-w-6xl 3xl:max-w-7xl mx-auto px-5 sm:px-6 py-6">
          <div className="rounded-[32px] px-6 sm:px-12 py-10 sm:py-14 text-center" style={{ backgroundColor: '#F7EFDD' }}>
          <div className="max-w-3xl mx-auto">
            <FadeIn>
              <p className={`${eyebrow}`} style={{ color: '#431858' }}>{c.local.eyebrow}</p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-5" style={{ color: '#2A1023' }}>
                {c.local.heading}
              </h2>
              <p className="text-base leading-relaxed" style={{ color: '#655560' }}>
                {c.local.text}
              </p>
              <p className="text-base leading-relaxed mt-4" style={{ color: '#655560' }}>
                <LinkedText text={c.local.links} />
              </p>
            </FadeIn>
          </div>
          </div>
          </div>
        </section>

        {/* Moving Services */}
        <section>
          <div className="max-w-6xl 3xl:max-w-7xl mx-auto px-5 sm:px-6 py-10 lg:py-14">
            <FadeIn>
              <p className={`${eyebrow}`} style={{ color: '#431858' }}>{c.services.eyebrow}</p>
              <h2 className="text-3xl font-extrabold tracking-tight mb-10" style={{ color: '#2A1023' }}>{c.services.heading}</h2>
            </FadeIn>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {c.services.items.map(({ label, href, desc, icon }, i) => {
                const Icon = ICONS[icon] ?? Truck
                return (
                <FadeIn key={label} delay={i * 80}>
                  <Link href={href} className="block h-full rounded-[22px] p-6 transition-colors hover:bg-[#EDE0C6]" style={{ backgroundColor: '#F7EFDD' }}>
                    <span className="w-11 h-11 rounded-full flex items-center justify-center mb-4 bg-white">
                      <Icon size={20} style={{ color: '#431858' }} />
                    </span>
                    <p className="font-display text-[17px] mb-2" style={{ color: '#2A1023' }}>{label}</p>
                    <p className="text-[14px] leading-relaxed" style={{ color: '#655560' }}>{desc}</p>
                  </Link>
                </FadeIn>
              )})}
            </div>
          </div>
        </section>

        {/* Why Choose Stonegate */}
        <section>
          <div className="max-w-6xl 3xl:max-w-7xl mx-auto px-5 sm:px-6 py-6">
          <div className="rounded-[32px] px-6 sm:px-12 py-10 sm:py-14" style={{ backgroundColor: '#431858' }}>
            <FadeIn>
              <p className={eyebrow} style={{ color: '#FFFFFF' }}>{c.why.eyebrow}</p>
              <h2 className="text-3xl font-extrabold tracking-tight mb-10" style={{ color: '#FFFFFF' }}>{c.why.heading}</h2>
            </FadeIn>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {c.why.items.map((item, i) => (
                <FadeIn key={item.title} delay={i * 60}>
                  <div className="flex items-start gap-3">
                    
                    <div>
                      <p className="font-bold text-[16px] mb-1" style={{ color: '#FFFFFF' }}>{item.title}</p>
                      <p className="text-[15px] leading-relaxed" style={{ color: 'rgba(255,255,255,0.82)' }}>{item.desc}</p>
                    </div>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
          </div>
        </section>

        {/* Burnaby Areas We Serve */}
        <section>
          <div className="max-w-6xl 3xl:max-w-7xl mx-auto px-5 sm:px-6 py-10 lg:py-14">
            <FadeIn>
              <p className={`${eyebrow}`} style={{ color: '#431858' }}>{c.areas.eyebrow}</p>
              <h2 className="text-3xl font-extrabold tracking-tight mb-4" style={{ color: '#2A1023' }}>{c.areas.heading}</h2>
              <p className="text-base leading-relaxed max-w-2xl mb-8" style={{ color: '#655560' }}>
                {c.areas.intro}
              </p>
            </FadeIn>
            <div className="flex flex-wrap gap-3">
              {c.areas.list.map((area, i) => (
                <FadeIn key={area} delay={i * 40}>
                  <span
                    className="inline-flex items-center gap-2 text-sm font-semibold rounded-full px-4 py-2"
                    style={{ backgroundColor: '#F7EFDD', color: '#2A1023' }}
                  >
                    <MapPin size={13} style={{ color: '#431858' }} /> {area}
                  </span>
                </FadeIn>
              ))}
            </div>
            <p className="text-base leading-relaxed max-w-2xl mt-8" style={{ color: '#655560' }}>
              <LinkedText text={c.areas.outro} />
            </p>
          </div>
        </section>

        {/* Real Moving Jobs */}
        <section>
          <div className="max-w-6xl 3xl:max-w-7xl mx-auto px-5 sm:px-6 py-10 lg:py-14">
            <FadeIn>
              <p className={`${eyebrow}`} style={{ color: '#431858' }}>{c.jobs.eyebrow}</p>
              <h2 className="text-3xl font-extrabold tracking-tight mb-10" style={{ color: '#2A1023' }}>{c.jobs.heading}</h2>
            </FadeIn>
            <div className="grid sm:grid-cols-3 gap-4" style={{ gridAutoRows: '300px' }}>
              {c.jobs.photos.map((job, i) => (
                <FadeIn key={job.src} delay={i * 80}>
                  <div className="relative rounded-[24px] overflow-hidden h-full" style={{ backgroundColor: '#EBE2D6' }}>
                    <Image src={job.src} alt={job.alt} fill className="object-cover" style={{ objectPosition: job.pos }} />
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        <MovingReviews />

        {/* Pricing summary */}
        <section>
          <div className="max-w-4xl mx-auto px-6 py-16">
            <FadeIn>
              <div
                className="rounded-[28px] overflow-hidden flex flex-col sm:flex-row items-center gap-8 p-8 sm:p-10"
                style={{ backgroundColor: '#431858' }}
              >
                <div className="flex-1">
                  <p className={eyebrow} style={{ color: '#FFFFFF' }}>Moving pricing</p>
                  <div className="flex items-end gap-2 mb-2">
                    <span className="font-display text-6xl leading-none" style={{ color: '#FFFFFF' }}>$130</span>
                    <span className="text-lg font-semibold mb-1" style={{ color: 'rgba(255,255,255,0.75)' }}>/hr and up</span>
                  </div>
                  <p className="text-sm" style={{ color: 'rgba(255,255,255,0.82)' }}>2 movers from $130/hr, or 3 movers + 16&apos; truck from $170/hr. Plus a one-time flat-rate travel fee, explained upfront.</p>
                </div>
                <Link href="/pricing/moving" className="flex-shrink-0">
                  <Button className="sg-btn text-sm font-bold px-7 py-6 border-0 hover:bg-[#C5A26A]" style={{ backgroundColor: '#D4B37F', color: '#431858' }}>
                    See Full Pricing <ArrowRight size={15} className="ml-1" />
                  </Button>
                </Link>
              </div>
            </FadeIn>
          </div>
        </section>

        {/* FAQ */}
        <section>
          <div className="max-w-6xl 3xl:max-w-7xl mx-auto px-5 sm:px-6 py-10 lg:py-14">
            <FadeIn>
              <p className={`${eyebrow} mb-6`} style={{ color: '#431858' }}>{c.faqEyebrow}</p>
            </FadeIn>
            <div className="grid md:grid-cols-2 gap-3 sm:gap-4">
              {c.faqs.map(({ q, a }, i) => (
                <FadeIn key={q} delay={i * 60} className="h-full">
                  <div className="h-full rounded-[22px] p-6" style={{ backgroundColor: '#F7EFDD' }}>
                    <p className="font-bold text-[17px] mb-2" style={{ color: '#2A1023' }}>{q}</p>
                    <p className="text-[15px] leading-relaxed" style={{ color: '#655560' }}>{a}</p>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section>
          <FadeIn>
            <div className="max-w-6xl 3xl:max-w-7xl mx-auto px-5 sm:px-6 pt-6 pb-16 lg:pb-24">
            <div className="rounded-[32px] px-7 sm:px-12 py-10 sm:py-14 grid md:grid-cols-[1.4fr_1fr] gap-8 items-center" style={{ backgroundColor: '#431858' }}>
              <div>
              <p className="text-[13px] font-extrabold uppercase tracking-[0.22em] mb-3" style={{ color: 'rgba(255,255,255,0.75)' }}>{c.cta.eyebrow}</p>
              <h2 className="text-4xl sm:text-5xl leading-[1.06] mb-4" style={{ color: '#FFFFFF' }}>
                {c.cta.heading} <span style={{ color: '#D4B37F' }}>{c.cta.highlight}</span>
              </h2>
              <p className="text-lg mb-8 max-w-lg" style={{ color: 'rgba(255,255,255,0.82)' }}>
                {c.cta.text}
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/order">
                  <Button className="text-base px-10 py-6 sg-btn font-bold border-0 hover:bg-[#C5A26A]" style={{ backgroundColor: '#D4B37F', color: '#431858' }}>
                    {c.cta.button}
                  </Button>
                </Link>
                <PhoneLink className="inline-flex items-center justify-center text-base px-10 py-3 sg-btn font-bold hover:bg-white/10" style={{ color: '#FFFFFF', border: '2px solid rgba(255,255,255,0.6)' }}>
                  Call <PhoneNumber />
                </PhoneLink>
              </div>
              </div>
              <HouseMark className="w-full max-w-[320px] justify-self-center md:justify-self-end" />
            </div>
            </div>
          </FadeIn>
        </section>

      </main>

      <Footer />
      <StickyCallBar watchId="booking-start" quoteHref="/order" />
    </div>
  )
}

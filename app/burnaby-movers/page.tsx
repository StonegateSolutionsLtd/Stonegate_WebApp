import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import Navbar from '@/components/landing/Navbar'
import Footer from '@/components/landing/Footer'
import { Button } from '@/components/ui/button'
import { PhoneLink, PhoneNumber } from '@/components/PhoneNumber'
import {
  Truck, Building2,
  Home, MapPin, ArrowRight,
  Warehouse,
} from 'lucide-react'
import FadeIn from '@/components/landing/FadeIn'
import LinkedText from '@/components/moving/LinkedText'
import { MovingHero, MovingReviews, eyebrow } from '@/components/moving/MovingSections'
import StickyCallBar from '@/components/landing/StickyCallBar'
import { SITE_URL, providerLd, hourlyOfferLd, faqLd } from '@/lib/seo/site'
import { JsonLd } from '@/components/seo/SeoBlocks'

export const metadata: Metadata = {
  title: { absolute: 'Burnaby Movers & Moving Company | Stonegate Moving Solutions' },
  description: 'Stonegate Moving Solutions is a Burnaby moving company: apartment, condo, house and storage unit moves with 2 uniformed movers and a truck from $130/hr + GST.',
  alternates: { canonical: 'https://www.stonegatemoving.com/burnaby-movers' },
}

const services = [
  { label: 'Apartment & Condo Moving', href: '/apartment-moving', desc: 'Studio to 3-bedroom moves across Burnaby high-rises and low-rises.', Icon: Building2 },
  { label: 'House Moving', href: '/residential-moving', desc: 'Full household moves, handled by our own uniformed crew.', Icon: Home },
  { label: 'Storage Unit Moves', href: '/moving', desc: 'Contents of a storage unit or locker picked up or delivered, as one more stop at the same hourly rate.', Icon: Warehouse },
  { label: 'Packing Services', href: '/packing-services', desc: 'The whole home, just the kitchen, or only what breaks. Same hourly rate, materials extra.', Icon: Truck },
]

const whyChoose = [
  { title: 'Transparent Pricing', desc: 'One flat hourly rate, quoted upfront. No fuel surcharge, no surprise fees.' },
  { title: 'Truck Included', desc: 'Our fully-equipped moving truck is part of the hourly rate, not billed separately.' },
  { title: 'Professional Equipment', desc: 'Moving blankets, straps, and dollies included on every job.' },
  { title: 'Insured', desc: 'Every move is covered by our CGL insurance for damage to property.' },
  { title: 'Professional Crew', desc: 'Our own uniformed team - no subcontractors, no surprises on moving day.' },
  { title: 'No Hidden Fees', desc: 'The rate we quote is the rate you pay, plus GST.' },
]

const areas = [
  'Metrotown', 'Brentwood', 'Burnaby Heights', 'Edmonds',
  'Lougheed', 'Deer Lake', 'Capitol Hill', 'Burnaby Mountain',
]

const jobs = [
  { src: '/burnaby/burnaby-move-truck-loading-bright.png', alt: 'Stonegate mover carrying wrapped furniture down the truck ramp during a Burnaby apartment move', position: 'center' },
  { src: '/burnaby/burnaby-move-truck-night.jpg', alt: 'Stonegate Moving Solutions truck parked outside a Burnaby home', position: 'center 40%' },
  { src: '/burnaby/burnaby-move-truck-street.jpg', alt: 'Stonegate moving truck loaded with wrapped furniture on a Burnaby street', position: 'center' },
]


const faqs = [
  {
    q: 'How much do movers cost in Burnaby?',
    a: 'Moving is $130/hr + GST for 2 professional movers and a fully-equipped truck, or $170/hr + GST for 3 movers with a 16\' truck, with a 3-hour minimum. We also charge a one-time flat-rate travel fee, explained to you ahead of time. Since we\'re based in Burnaby, local jobs often work out more affordably too - see our full pricing breakdown for details.',
  },
  {
    q: 'Can you move things from a storage unit in Burnaby?',
    a: 'Yes. We pick up the contents of a storage unit or locker and bring them to your home, or take them into storage. It is one more stop on the same hourly rate, so tell us the storage address and unit size when you book.',
  },
  {
    q: 'Do you provide moving blankets and equipment?',
    a: 'Yes - moving blankets, straps, and dollies are included on every job at no extra cost, along with floor and door-frame protection.',
  },
  {
    q: 'Do you move apartments and condos?',
    a: 'Yes, apartment and condo moves are a big part of what we do across Burnaby, from studios to multi-bedroom units.',
  },
  {
    q: 'What areas around Burnaby do you serve?',
    a: 'We regularly work in Metrotown, Brentwood, Burnaby Heights, Edmonds, Lougheed, Deer Lake, Capitol Hill, and Burnaby Mountain, plus the rest of Metro Vancouver.',
  },
  {
    q: 'Do you offer better rates for local Burnaby jobs?',
    a: 'Yes - since we\'re based in Burnaby, we can often offer more competitive pricing on jobs close to home, and additional savings when we have other bookings in your area. Ask us when you request a quote.',
  },
]

const serviceLd = {
  '@type': 'Service',
  serviceType: 'Moving Company',
  name: 'Burnaby Movers - Stonegate Moving Solutions',
  areaServed: {
    '@type': 'City',
    name: 'Burnaby',
    containedInPlace: { '@type': 'AdministrativeArea', name: 'Metro Vancouver' },
  },
  url: `${SITE_URL}/burnaby-movers`,
  provider: providerLd,
  offers: [
    hourlyOfferLd('2 movers with a truck', 130),
    hourlyOfferLd("3 movers with a 16' truck", 170),
  ],
}

export default function BurnabyMoversPage() {
  return (
    <div className="flex flex-col min-h-screen" style={{ backgroundColor: '#F9F1EA' }}>
      <JsonLd graph={[serviceLd, faqLd(faqs)]} />
      <Navbar />

      <main className="flex-1">

        {/* Hero: the same layout as the service and city pages (photo and quote card together) */}
        <MovingHero
          heading={['Professional Movers in', 'Burnaby, BC']}
          intro="Stonegate Moving Solutions is a Burnaby moving company: a local, uniformed crew with a fully equipped truck for apartment, condo, house and storage unit moves across Burnaby and all of Metro Vancouver. Transparent hourly pricing, no hidden fees."
          phoneLead="A local Burnaby moving company with a uniformed crew and a fully equipped truck."
          photo={{ src: '/burnaby/burnaby-movers-hero.jpg', alt: 'Stonegate Moving Solutions truck loaded with a wardrobe box and moving boxes during a Burnaby move', pos: 'center 38%' }}
        />

        {/* Local Burnaby Moving Company */}
        <section>
          <div className="max-w-6xl 3xl:max-w-7xl mx-auto px-5 sm:px-6 py-6">
          <div className="rounded-[4px] sg-leaf px-6 sm:px-12 py-10 sm:py-14 text-center" style={{ backgroundColor: '#FFFFFF' }}>
          <div className="max-w-3xl mx-auto">
            <FadeIn>
              <p className={`${eyebrow}`} style={{ color: '#3D142B' }}>Local Burnaby moving company</p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-5" style={{ color: '#3D142B' }}>
                A Moving Company That Actually Lives Here
              </h2>
              <p className="text-base leading-relaxed" style={{ color: '#6A5562' }}>
                Stonegate Moving Solutions is based in Burnaby, and it shows in how we work - we know the buildings, the elevator booking windows, and the fastest routes around town. We also serve the rest of Metro Vancouver, but Burnaby is home base, which means quicker scheduling and local know-how on every job.
              </p>
              <p className="text-base leading-relaxed mt-4" style={{ color: '#6A5562' }}>
                <LinkedText text="Moving out of a Metrotown or Brentwood tower? See [apartment and condo moving](/apartment-moving) for how we work around elevator bookings and loading bays. Moving a house near Deer Lake or Burnaby Heights? See [residential moving](/residential-moving). Every move is billed at the same hourly [moving rates](/pricing/moving). Before a condo move, see our [condo moving checklist](/guides/vancouver-condo-moving-checklist)." />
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
              <p className={`${eyebrow}`} style={{ color: '#3D142B' }}>What we do</p>
              <h2 className="text-3xl font-extrabold tracking-tight mb-10" style={{ color: '#3D142B' }}>Moving Services in Burnaby</h2>
            </FadeIn>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {services.map(({ label, href, desc, Icon }, i) => (
                <FadeIn key={label} delay={i * 80}>
                  <Link href={href} className="block h-full rounded-[4px] p-6 transition-colors hover:bg-[#F1E4D5]" style={{ backgroundColor: '#FFFFFF' }}>
                    <span className="w-11 h-11 rounded-full flex items-center justify-center mb-4 bg-white">
                      <Icon size={20} style={{ color: '#3D142B' }} />
                    </span>
                    <p className="font-display text-[17px] mb-2" style={{ color: '#3D142B' }}>{label}</p>
                    <p className="text-[14px] leading-relaxed" style={{ color: '#6A5562' }}>{desc}</p>
                  </Link>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* Why Choose Stonegate */}
        <section>
          <div className="max-w-6xl 3xl:max-w-7xl mx-auto px-5 sm:px-6 py-6">
          <div className="rounded-[4px] sg-leaf px-6 sm:px-12 py-10 sm:py-14 sg-plum" style={{ backgroundColor: '#3D142B' }}>
            <FadeIn>
              <p className={eyebrow} style={{ color: '#FFFFFF' }}>Why choose us</p>
              <h2 className="text-3xl font-extrabold tracking-tight mb-10" style={{ color: '#FFFFFF' }}>Why Choose Stonegate</h2>
            </FadeIn>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {whyChoose.map((item, i) => (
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
              <p className={`${eyebrow}`} style={{ color: '#3D142B' }}>Coverage</p>
              <h2 className="text-3xl font-extrabold tracking-tight mb-4" style={{ color: '#3D142B' }}>Burnaby Areas We Serve</h2>
              <p className="text-base leading-relaxed max-w-2xl mb-8" style={{ color: '#6A5562' }}>
                From Metrotown high-rises to houses near Deer Lake, we move Burnaby residents across every neighbourhood, including:
              </p>
            </FadeIn>
            <div className="flex flex-wrap gap-3">
              {areas.map((area, i) => (
                <FadeIn key={area} delay={i * 40}>
                  <span
                    className="inline-flex items-center gap-2 text-sm font-semibold rounded-full px-4 py-2"
                    style={{ backgroundColor: '#FFFFFF', color: '#3D142B' }}
                  >
                    <MapPin size={13} style={{ color: '#3D142B' }} /> {area}
                  </span>
                </FadeIn>
              ))}
            </div>
            <p className="text-base leading-relaxed max-w-2xl mt-8" style={{ color: '#6A5562' }}>
              <LinkedText text="Moving between Burnaby and a neighbouring city? We also move people in [Vancouver](/locations/vancouver), [New Westminster](/locations/new-westminster), [Coquitlam](/locations/coquitlam) and [Richmond](/locations/richmond), or see [all service areas](/locations)." />
            </p>
          </div>
        </section>

        {/* Real Moving Jobs */}
        <section>
          <div className="max-w-6xl 3xl:max-w-7xl mx-auto px-5 sm:px-6 py-10 lg:py-14">
            <FadeIn>
              <p className={`${eyebrow}`} style={{ color: '#3D142B' }}>Real moves</p>
              <h2 className="text-3xl font-extrabold tracking-tight mb-10" style={{ color: '#3D142B' }}>Real Moving Jobs</h2>
            </FadeIn>
            <div className="grid sm:grid-cols-3 gap-4" style={{ gridAutoRows: '300px' }}>
              {jobs.map((job, i) => (
                <FadeIn key={job.src} delay={i * 80}>
                  <div className="relative rounded-[4px] overflow-hidden h-full" style={{ backgroundColor: '#E9D9C6' }}>
                    <Image src={job.src} alt={job.alt} fill className="object-cover" style={{ objectPosition: job.position }} />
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
                className="rounded-[4px] overflow-hidden flex flex-col sm:flex-row items-center gap-8 p-8 sm:p-10"
                style={{ backgroundColor: '#3D142B' }}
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
                  <Button className="sg-gold sg-btn text-sm font-bold px-7 py-6 border-0 hover:bg-[#2B0D1F]" style={{ backgroundColor: '#C5A477', color: '#241E23' }}>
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
              <p className={`${eyebrow} mb-6`} style={{ color: '#3D142B' }}>Common questions</p>
            </FadeIn>
            <div className="grid md:grid-cols-2 gap-3 sm:gap-4">
              {faqs.map(({ q, a }, i) => (
                <FadeIn key={q} delay={i * 60} className="h-full">
                  <div className="h-full rounded-[4px] p-6" style={{ backgroundColor: '#FFFFFF' }}>
                    <p className="font-bold text-[17px] mb-2" style={{ color: '#3D142B' }}>{q}</p>
                    <p className="text-[15px] leading-relaxed" style={{ color: '#6A5562' }}>{a}</p>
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
            <div className="rounded-[4px] sg-leaf px-7 sm:px-12 py-10 sm:py-14 grid md:grid-cols-[1.4fr_1fr] gap-8 items-center sg-plum" style={{ backgroundColor: '#3D142B' }}>
              <div>
              <p className="text-[13px] font-extrabold uppercase tracking-[0.22em] mb-3" style={{ color: 'rgba(255,255,255,0.75)' }}>Stonegate Moving Solutions</p>
              <h2 className="text-4xl sm:text-5xl leading-[1.06] mb-4" style={{ color: '#FFFFFF' }}>
                Get a Free Estimate for <span style={{ color: '#E7C9A2' }}>Your Burnaby Move</span>
              </h2>
              <p className="text-lg mb-8 max-w-lg" style={{ color: 'rgba(255,255,255,0.82)' }}>
                Transparent hourly pricing, no surprises.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/order">
                  <Button className="sg-gold text-base px-10 py-6 sg-btn font-bold border-0 hover:bg-[#2B0D1F]" style={{ backgroundColor: '#C5A477', color: '#241E23' }}>
                    Request a Free Estimate
                  </Button>
                </Link>
                <PhoneLink className="inline-flex items-center justify-center text-base px-10 py-3 sg-btn font-bold hover:bg-white/10" style={{ color: '#FFFFFF', border: '2px solid rgba(255,255,255,0.6)' }}>
                  Call <PhoneNumber />
                </PhoneLink>
              </div>
              </div>
              <Image src="/holiday/wreath.png" alt="A holiday wreath with a velvet bow" width={700} height={781} sizes="300px" className="w-full max-w-[260px] h-auto justify-self-center md:justify-self-end" />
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

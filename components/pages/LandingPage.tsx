import Image from 'next/image'
import Navbar from '@/components/landing/Navbar'
import Footer from '@/components/landing/Footer'
import FadeIn from '@/components/landing/FadeIn'
import ServicesCarousel from '@/components/landing/ServicesCarousel'
import StickyCallBar from '@/components/landing/StickyCallBar'
import { JsonLd } from '@/components/seo/SeoBlocks'
import LinkedText from '@/components/moving/LinkedText'
import { MovingHero, MovingPriceBlock, MovingReviews, MovingFaq, MovingClose, CityPills, GREEN, INK, MUTED, CREAM, LINE, eyebrow, sectionWrap } from '@/components/moving/MovingSections'
import { CARD, h2Size } from '@/components/brand'
import { SITE_URL, MOVE_BOOK_HREF, providerLd, faqLd, type Faq } from '@/lib/seo/site'
import { getCity, cityHref } from '@/lib/seo/cities'
import { movingServiceCards, RATE_TEXT, type MovingService } from '@/lib/moving-services'
import type { LandingBlock, LandingContent } from '@/lib/landing'

/**
 * Landing pages made in the CMS (content/landing/<slug>.json, served at /<slug>). Editors pick and order
 * sections; every section is one of the site's existing designs, so a new page always matches the rest of the site.
 */

function TextSection({ block }: { block: Extract<LandingBlock, { _template: 'text' }> }) {
  const paragraphs = block.body.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean)
  return (
    <section style={{ backgroundColor: CREAM }}>
      <div className={`${sectionWrap} py-8 lg:py-12`}>
        <div className={`rounded-[22px] md:rounded-[24px] overflow-hidden grid grid-cols-[minmax(0,1fr)] ${block.photo ? 'md:grid-cols-[0.9fr_1.1fr]' : ''}`} style={{ backgroundColor: CARD }}>
          {block.photo && (
            <div className="relative order-2 md:order-1 mx-3 mb-3 md:m-0 rounded-[16px] md:rounded-none overflow-hidden aspect-[5/4] md:aspect-auto md:min-h-[340px]" style={{ backgroundColor: LINE }}>
              <Image src={block.photo.src} alt={block.photo.alt} fill sizes="(max-width: 768px) 100vw, 520px" className="object-cover" style={{ objectPosition: block.photo.pos ?? 'center' }} />
            </div>
          )}
          <FadeIn className="order-1 md:order-2 px-5 sm:px-10 lg:px-11 py-7 sm:py-12 md:py-9 self-center">
            {block.eyebrow && <p className={eyebrow} style={{ color: GREEN }}>{block.eyebrow}</p>}
            <h2 className={`${h2Size} mb-4`} style={{ color: INK }}>{block.heading}</h2>
            {paragraphs.map(p => (
              <p key={p} className="mt-3 text-[16px] leading-relaxed" style={{ color: MUTED }}><LinkedText text={p} /></p>
            ))}
          </FadeIn>
        </div>
      </div>
    </section>
  )
}

function ServicesSection({ block }: { block: Extract<LandingBlock, { _template: 'services' }> }) {
  const cards = movingServiceCards(undefined, (block.services ?? []) as MovingService['slug'][])
  if (!cards.length) return null
  return (
    <section style={{ backgroundColor: CREAM }}>
      <div className={`${sectionWrap} py-8 lg:py-12`}>
        <FadeIn>
          <h2 className={`${h2Size} mb-6`} style={{ color: INK }}>{block.heading}</h2>
        </FadeIn>
        <ServicesCarousel cards={cards} label={block.heading} />
      </div>
    </section>
  )
}

function CitiesSection({ block }: { block: Extract<LandingBlock, { _template: 'cities' }> }) {
  const links = (block.cities ?? []).map(getCity).filter(c => c !== undefined).map(c => ({ href: cityHref(c), label: c.name }))
  if (!links.length) return null
  return (
    <section style={{ backgroundColor: CREAM }}>
      <div className={`${sectionWrap} py-8 lg:py-12`}>
        <h2 className={`${h2Size} mb-6`} style={{ color: INK }}>{block.heading}</h2>
        <CityPills links={links} />
      </div>
    </section>
  )
}

function Block({ block }: { block: LandingBlock }) {
  switch (block._template) {
    case 'text': return <TextSection block={block} />
    case 'services': return <ServicesSection block={block} />
    case 'price': return <MovingPriceBlock note={block.note || RATE_TEXT} />
    case 'reviews': return <MovingReviews />
    case 'faq': return <MovingFaq heading={block.heading} faqs={block.faqs ?? []} />
    case 'cities': return <CitiesSection block={block} />
    case 'close': return <MovingClose heading={block.heading} text={block.text} />
    default: return null
  }
}

export default function LandingPage({ page }: { page: LandingContent }) {
  const faqs: Faq[] = page.sections.flatMap(b => (b._template === 'faq' ? b.faqs ?? [] : []))
  return (
    <div className="flex flex-col min-h-screen" style={{ backgroundColor: CREAM }}>
      <JsonLd graph={[
        {
          '@type': 'Service',
          name: page.title,
          serviceType: 'Moving',
          description: page.metaDescription,
          url: `${SITE_URL}/${page.slug}`,
          provider: providerLd,
        },
        ...(faqs.length ? [faqLd(faqs)] : []),
      ]} />
      <Navbar />
      <main className="flex-1">
        <MovingHero
          heading={[page.hero.line1, page.hero.line2]}
          divider={page.hero.divider || undefined}
          dividerInH1={page.hero.dividerInH1}
          intro={page.hero.intro}
          photo={page.hero.photo}
        />
        {page.sections.map((block, i) => <Block key={i} block={block} />)}
      </main>
      <Footer />
      <StickyCallBar watchId="booking-start" quoteHref={MOVE_BOOK_HREF} />
    </div>
  )
}

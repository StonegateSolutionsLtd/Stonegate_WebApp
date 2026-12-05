import Image, { getImageProps } from 'next/image'
import Link from 'next/link'
import GoogleLogo from '@/components/GoogleLogo'
import { Shield, Sofa, ReceiptText, MapPin, ArrowRight, Phone, Plus } from 'lucide-react'
import FadeIn from '@/components/landing/FadeIn'
import ReviewsRow from '@/components/landing/ReviewsRow'
import { PhoneLink, PhoneNumber } from '@/components/PhoneNumber'
import { MOVE_BOOK_HREF } from '@/lib/seo/site'
import { MOVING_REVIEWS, type ServicePhoto } from '@/lib/moving-services'
import BookingStart from './BookingStart'
import GoogleStars from '@/components/GoogleStars'
import { PURPLE, CARD, ORANGE, ON_PURPLE, h2Size, btnOrange, btnOutline, Kicker, Intro, Stars } from '@/components/brand'
import { CONTACT_EMAIL } from '@/lib/contact'

export const GREEN = '#3D142B'
export const INK = '#241E23'
export const MUTED = '#6A5562'
export const CREAM = '#F9F1EA'
export const CLAY = '#C5A477'
export const LINE = '#E9D9C6'

/** Small label over a headline: an orange dot, then the words in sentence case (no all-caps) */
export const eyebrow = 'block text-[15px] font-semibold mb-2'
export const sectionWrap = 'max-w-6xl 3xl:max-w-7xl mx-auto px-5 sm:px-6 3xl:px-8'

/** The Stonegate mascot: thumbs up, holding an SG box; transparent PNG cut off at the waist */
export const MASCOT = '/moving/mascot-purple.png'

const TIERS = [
  { crew: '2 movers + truck', price: '$130', fit: 'Studios, 1- and 2-bedroom apartments' },
  { crew: '3 movers + 16\' truck', price: '$170', fit: 'Anything bigger than a 2-bedroom apartment' },
]

const filterOf = (p: ServicePhoto) => (p.brightness ? `brightness(${p.brightness})` : 'none')

/** One <picture>: the phone photo, swapped for the desktop photo from lg (1024px) up, so only one is downloaded */
function HeroPicture({ photo, desktop }: { photo: ServicePhoto; desktop: ServicePhoto }) {
  // No preload link: it would fetch one of the two photos on every screen
  const common = { fill: true, loading: 'eager', fetchPriority: 'high', quality: 90, sizes: '100vw' } as const
  const { props: { srcSet: desktopSet } } = getImageProps({ ...common, src: desktop.src, alt: desktop.alt })
  const { props: { srcSet: phoneSet, ...img } } = getImageProps({ ...common, src: photo.src, alt: photo.alt })
  const vars = {
    '--pos': photo.pos ?? 'center', '--pos-lg': desktop.pos ?? 'center',
    '--filter': filterOf(photo), '--filter-lg': filterOf(desktop),
  } as React.CSSProperties
  return (
    <picture>
      <source media="(min-width: 1024px)" srcSet={desktopSet} sizes="100vw" />
      <source srcSet={phoneSet} sizes="100vw" />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes from getImageProps */}
      <img
        {...img}
        className="object-cover [object-position:var(--pos)] [filter:var(--filter)] lg:[object-position:var(--pos-lg)] lg:[filter:var(--filter-lg)]"
        style={{ ...img.style, ...vars, objectPosition: undefined }}
      />
    </picture>
  )
}

/** The intro up to its first full stop (all of it when it is one sentence) */
const firstSentence = (t: string) => { const i = t.search(/[.!?](\s|$)/); return i === -1 ? t : t.slice(0, i + 1) }

/** Insured and the Google rating, in one quiet line */
function TrustLine({ className = '' }: { className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-x-3 min-[400px]:gap-x-4 sm:gap-x-6 gap-y-2 ${className}`}>
      {([
        { Icon: Shield, label: 'Insured' },
        { Icon: Sofa, label: 'Furniture Protection' },
        { Icon: ReceiptText, label: 'Upfront Rates' },
      ] as const).map(({ Icon, label }) => (
        <li key={label} className="flex items-center gap-1 sm:gap-1.5 text-[12.5px] min-[400px]:text-[13px] sm:text-[14px] font-semibold whitespace-nowrap" style={{ color: 'rgba(255,255,255,0.88)' }}>
          <Icon size={15} style={{ color: '#C5A477' }} aria-hidden /> {label}
        </li>
      ))}
    </ul>
  )
}

/** "MOVERS IN" -> "Movers in", "METRO VANCOUVER" -> "Metro Vancouver": the same words, set in sentence style */
const SMALL = new Set(['in', 'of', 'and', 'the', 'for', 'to', 'on'])
const tidy = (t: string) => t.toLowerCase().split(' ').map((w, i) => (i > 0 && SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(' ')

/**
 * Service and city hero: the headline left-aligned on white, the photo in a tall rounded panel and the quote form on a
 * purple card. Phones: headline, then the photo with the purple card overlapping its lower edge. Desktop: headline and
 * card on the left, the photo on the right. (The homepage hero is centred instead; the pieces are the same.)
 */
export function MovingHero({ heading, divider = 'METRO VANCOUVER', dividerInH1 = false, intro, phoneLead, photo, desktopPhoto }: {
  /** First words, then the purple last word(s) */
  heading: [string, string]
  /** A region label ("METRO VANCOUVER"), or, with `dividerInH1`, words between the two parts ("MOVERS IN") */
  divider?: string
  dividerInH1?: boolean
  intro: string
  /** The one line phones show under the headline (default: the intro's first sentence) */
  phoneLead?: string
  photo: ServicePhoto
  /** A different photo from the lg breakpoint up; phones keep `photo` */
  desktopPhoto?: ServicePhoto
}) {
  return (
    <section className="relative" style={{ backgroundColor: '#3D142B' }}>
      {/* One composition, no fade: the photo stays clear and the words sit on a solid burgundy block laid over it
          (the left of the photo on desktop; rising into its bottom edge on phones) */}
      <div className="relative h-[300px] sm:h-[420px] lg:h-[min(620px,calc(100svh-68px))] lg:min-h-[520px]">
        {desktopPhoto ? (
          <HeroPicture photo={photo} desktop={desktopPhoto} />
        ) : (
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            priority
            quality={88}
            sizes="100vw"
            className="object-cover"
            style={{ objectPosition: photo.pos ?? 'center', filter: photo.brightness ? `brightness(${photo.brightness})` : undefined }}
          />
        )}
        <div className="absolute inset-y-0 left-0 hidden lg:flex w-[min(50%,680px)] items-center" style={{ backgroundColor: '#3D142B' }}>
          <div className="w-full pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))] pr-12">
            <GoogleStars label="4.9 on Google" className="mb-5" />
            <h1 className="font-extrabold leading-[0.96] tracking-[-0.035em] text-[clamp(3.2rem,4.4vw,4.6rem)]" style={{ color: '#FFFFFF' }}>
              {heading[0]} {dividerInH1 && <>{tidy(divider)} </>}<span>{heading[1]}</span>
            </h1>
            <p className="mt-6 text-[18px] leading-relaxed max-w-[500px]" style={{ color: 'rgba(255,255,255,0.86)' }}>{intro}</p>
            <div className="mt-8 max-w-[540px]"><BookingStart /></div>
            <TrustLine className="mt-5" />
          </div>
        </div>
      </div>
      <div className="lg:hidden relative -mt-5 sm:-mt-6">
        <div className="relative px-5 sm:px-6 pt-3" style={{ backgroundColor: '#3D142B' }}>
            <svg aria-hidden viewBox="0 0 390 40" preserveAspectRatio="none" className="absolute left-0 -top-[39px] w-full h-[40px] block"><path d="M0 40V4C60 -2 120 4 180 14S300 18 390 36V40Z" fill="#3D142B" /></svg>
          <GoogleStars label="4.9 on Google" className="mb-1.5" />
          <h1 className="font-extrabold leading-[0.96] tracking-[-0.035em] text-[clamp(1.9rem,7.2vw,2.7rem)]" style={{ color: '#FFFFFF' }}>
            {heading[0]} {dividerInH1 && <>{tidy(divider)} </>}<span>{heading[1]}</span>
          </h1>
        </div>
      </div>
      <div className={`lg:hidden ${sectionWrap} pt-2 pb-4`}>
        <p className="sm:hidden text-[14px] leading-snug" style={{ color: 'rgba(255,255,255,0.82)' }}>{phoneLead ?? firstSentence(intro)}</p>
        <p className="hidden sm:block text-[17px] leading-relaxed max-w-[600px]" style={{ color: 'rgba(255,255,255,0.82)' }}>{intro}</p>
        <div id="booking-start" className="mt-3"><BookingStart /></div>
        <TrustLine className="mt-3" />
      </div>
    </section>
  )
}

/** The rates on a purple panel; with `quotePoints` (moves priced per job) those points show instead of the rates */
export function MovingPriceBlock({ note, quotePoints }: { note: string; quotePoints?: string[] }) {
  return (
    <section style={{ backgroundColor: CREAM }}>
      <div className={`${sectionWrap} py-8 lg:py-12`}>
        <FadeIn>
          <div className="relative overflow-hidden rounded-[4px] sg-leaf p-6 sm:p-10 lg:p-12 grid lg:grid-cols-[1fr_1.15fr] gap-8 lg:gap-12 items-center sg-plum" style={{ backgroundColor: PURPLE, color: '#FFFFFF' }}>
            <Image src="/holiday/gift.png" alt="" aria-hidden width={600} height={610} sizes="120px" className="pointer-events-none absolute -right-3 -bottom-4 w-[78px] sm:w-[104px] h-auto opacity-95" />
            <div>
              <Kicker light>{quotePoints ? 'Quoted for your move' : 'Clear hourly pricing'}</Kicker>
              <h2 className={h2Size}>Know the Price Before You Book</h2>
              <p className="mt-3 text-[16px] leading-relaxed mb-7" style={{ color: ON_PURPLE }}>{note}</p>
              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
                <Link href={MOVE_BOOK_HREF} className={`sg-gold ${btnOrange} whitespace-nowrap`} style={{ backgroundColor: ORANGE, color: '#241E23' }}>
                  Request a Free Estimate <ArrowRight size={18} aria-hidden />
                </Link>
                <Link href="/pricing/moving" className="inline-flex items-center justify-center sg-btn min-h-[52px] px-6 font-bold whitespace-nowrap border-2 border-[rgba(255,255,255,0.6)] hover:bg-white/10" style={{ color: '#FFFFFF' }}>
                  See All Moving Prices
                </Link>
              </div>
            </div>
            {quotePoints ? (
              <ul className="rounded-[4px] px-6 sm:px-8 py-2" style={{ backgroundColor: '#FFFFFF' }}>
                {quotePoints.map((p, n) => (
                  <li key={p} className="py-4 text-[17px] font-bold leading-snug" style={{ color: INK, borderTop: n ? `1px solid ${LINE}` : undefined }}>
                    {p}
                  </li>
                ))}
              </ul>
            ) : (
            <ul className="grid grid-cols-2 gap-3 sm:gap-4">
              {TIERS.map((t, i) => (
                <li key={t.crew} className="rounded-[4px] p-4 sm:p-6 text-center" style={{ backgroundColor: i === 0 ? '#FFFFFF' : CARD, color: INK }}>
                  <p className="text-[14px] sm:text-[16px] font-bold">{t.crew}</p>
                  <p className="font-display mt-2 leading-none text-[clamp(2.2rem,5vw,3.3rem)]" style={{ color: PURPLE }}>{t.price}<span className="text-[0.38em] font-semibold" style={{ color: MUTED }}> /hr</span></p>
                  <p className="mt-1 text-[13px] font-semibold" style={{ color: MUTED }}>+ GST</p>
                  <p className="mt-2 text-[13px] sm:text-[14px] leading-snug" style={{ color: MUTED }}>{t.fit}</p>
                </li>
              ))}
            </ul>
            )}
          </div>
        </FadeIn>
      </div>
    </section>
  )
}

export function MovingReviews() {
  return (
    <section style={{ backgroundColor: CREAM }}>
      <div className={`${sectionWrap} py-10 lg:py-14`}>
        <FadeIn>
          <Intro kicker="Reviews" title="What Our Customers Say" text={<span className="inline-flex items-center gap-2 font-semibold" style={{ color: INK }}><Stars size={17} /> <GoogleLogo size={16} /> 4.9 from Google reviews</span>} />
        </FadeIn>
        <ReviewsRow reviews={MOVING_REVIEWS} />
        <div className="text-center">
          <a href="https://maps.app.goo.gl/ooQYs564eGP7JZbC6" target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 sg-btn min-h-[52px] px-7 font-bold hover:bg-[#F1E4D5]" style={{ backgroundColor: CARD, color: PURPLE }}>
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-white"><GoogleLogo size={14} /></span> Read More Reviews on Google →
          </a>
        </div>
      </div>
    </section>
  )
}

/** Links to city pages, as soft lavender chips */
export function CityPills({ links }: { links: { href: string; label: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-2.5">
      {links.map(l => (
        <li key={l.href}>
          <Link href={l.href} className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-[15px] font-bold transition-colors hover:bg-[#F1E4D5]" style={{ backgroundColor: CARD, color: INK }}>
            <MapPin size={14} style={{ color: PURPLE }} aria-hidden /> {l.label}
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** Questions as soft cards that open in place, with a call button beside them; `mascot` adds the mascot under it on desktop */
export function MovingFaq({ heading, faqs, mascot = false }: { heading: string; faqs: { q: string; a: string }[]; mascot?: boolean }) {
  return (
    <section style={{ backgroundColor: CREAM }}>
      <div className={`${sectionWrap} py-10 lg:py-14 grid lg:grid-cols-[1fr_1.7fr] gap-8 lg:gap-14`}>
        <div className="flex flex-col">
          <h2 className={`${h2Size} mb-3`} style={{ color: INK }}>{heading}</h2>
          <p className="text-[16px] leading-relaxed mb-6" style={{ color: MUTED }}>Still have a question? Call us and we will walk you through it.</p>
          <PhoneLink className={`${btnOutline} self-start`} style={{ color: PURPLE, fontVariantNumeric: 'lining-nums tabular-nums' }}>
            <Phone size={16} fill="currentColor" aria-hidden /> Call <PhoneNumber />
          </PhoneLink>
          {mascot && (
            <div className="hidden lg:block relative mt-auto pt-10 w-full max-w-[300px] aspect-square">
              <Image src={MASCOT} alt="" fill sizes="300px" className="object-contain object-bottom" />
            </div>
          )}
        </div>
        <div className="flex flex-col gap-3">
          {faqs.map(f => (
            <details key={f.q} className="group rounded-[4px] px-5 sm:px-6 py-4 sm:py-5 transition-colors open:bg-[#F1E4D5]" style={{ backgroundColor: CARD }}>
              <summary className="flex items-start justify-between gap-4 cursor-pointer list-none text-[17px] font-bold leading-snug" style={{ color: INK }}>
                {f.q}
                <span className="shrink-0 w-8 h-8 -my-1 rounded-full flex items-center justify-center bg-white transition-transform group-open:rotate-45" aria-hidden>
                  <Plus size={18} style={{ color: PURPLE }} />
                </span>
              </summary>
              <p className="mt-3 text-[16px] leading-relaxed" style={{ color: MUTED }}>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

/**
 * Close: the homepage's closing panel. A small label, the headline with its last words in orange, book or call,
 * hours and email, and the house from the truck (or the mascot, `art="mascot"`).
 */
export function MovingClose({ heading, text, art = 'house' }: { heading: string; text: string; art?: 'house' | 'mascot' }) {
  const words = heading.split(' ')
  const cut = Math.max(1, words.length - 2)
  return (
    <section style={{ backgroundColor: CREAM }}>
      <div className={`${sectionWrap} pt-6 pb-16 lg:pb-24`}>
        <div className={`relative overflow-hidden rounded-[4px] sg-leaf px-7 sm:px-12 grid md:grid-cols-[1.6fr_1fr] gap-8 ${art === 'house' ? 'py-10 sm:py-14 items-center' : 'pt-10 sm:pt-14 items-end'} sg-plum`} style={{ backgroundColor: INK, color: '#FFFFFF' }}>
          <div className={art === 'mascot' ? 'md:pb-14' : ''}>
            <p className="text-[13px] font-extrabold uppercase tracking-[0.22em]" style={{ color: 'rgba(255,255,255,0.75)' }}>Stonegate Moving Solutions</p>
            <h2 className="mt-3 leading-[1.04] text-[clamp(2.1rem,4.2vw,3.4rem)]">
              {words.slice(0, cut).join(' ')} <span style={{ color: '#E7C9A2' }}>{words.slice(cut).join(' ')}</span>
            </h2>
            <p className="mt-4 text-[17px] sm:text-[18px] leading-relaxed max-w-[46ch]" style={{ color: ON_PURPLE }}>{text}</p>
            <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap gap-3">
              <Link href={MOVE_BOOK_HREF} className={`sg-gold ${btnOrange} whitespace-nowrap`} style={{ backgroundColor: ORANGE, color: '#241E23' }}>
                Check Moving Availability <ArrowRight size={18} aria-hidden />
              </Link>
              <PhoneLink className="inline-flex items-center justify-center gap-2 sg-btn min-h-[52px] px-6 font-bold whitespace-nowrap border-2 border-[rgba(255,255,255,0.6)] hover:bg-white/10" style={{ color: '#FFFFFF', fontVariantNumeric: 'lining-nums tabular-nums' }}>
                Call <PhoneNumber />
              </PhoneLink>
            </div>
            <p className="mt-6 text-[15px]" style={{ color: 'rgba(255,255,255,0.75)' }}>
              6 am to 10 pm, 7 days a week · <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-4">{CONTACT_EMAIL}</a>
            </p>
          </div>
          {art === 'house' ? (
            <Image src="/holiday/wreath.png" alt="A holiday wreath with a velvet bow" width={700} height={781} sizes="300px" className="w-full max-w-[260px] h-auto justify-self-center md:justify-self-end" />
          ) : (
            <div className="relative justify-self-center md:justify-self-end w-[220px] sm:w-[280px] lg:w-[340px] aspect-square -mb-px">
              <Image src="/holiday/mascot-arms.png" alt="The Stonegate mover in a Santa hat, arms crossed" fill sizes="(max-width: 768px) 220px, 340px" className="object-contain object-bottom" />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

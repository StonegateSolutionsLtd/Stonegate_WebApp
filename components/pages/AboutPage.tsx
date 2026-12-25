/**
 * The about page (/about). Text and photos come from content/pages/about.json (editable in the CMS).
 * The Google rating, the insurance wording and the WorkSafeBC sentence stay in code: they are approved wording.
 */
import Image from 'next/image'
import { Clock, HardHat, PackageCheck, ReceiptText, ShieldCheck, type LucideIcon } from 'lucide-react'
import Navbar from '@/components/landing/Navbar'
import Footer from '@/components/landing/Footer'
import GoogleStars from '@/components/GoogleStars'
import FadeIn from '@/components/landing/FadeIn'
import StickyCallBar from '@/components/landing/StickyCallBar'
import GoogleLogo from '@/components/GoogleLogo'
import { MovingReviews, MovingClose, GREEN, INK, MUTED, CREAM, LINE, eyebrow, sectionWrap } from '@/components/moving/MovingSections'
import { getCities } from '@/lib/seo/cities'
import { MOVE_BOOK_HREF, WORKSAFEBC_STATEMENT } from '@/lib/seo/site'
import type { AboutContent } from '@/lib/pages'


const ICONS: Record<string, LucideIcon> = { clock: Clock, package: PackageCheck, receipt: ReceiptText }

export default function AboutPage({ content: c }: { content: AboutContent }) {
  const facts = [
    { big: '4.8', small: 'Google rating', google: true },
    { big: 'Burnaby', small: 'where we are based' },
    { big: String(getCities().length), small: 'cities we serve' },
  ]
  return (
    <div className="flex flex-col min-h-screen" style={{ backgroundColor: CREAM }}>
      <Navbar />

      <main className="flex-1">
        {/* Hero: who we are, with the crew photo in a rounded frame */}
        <section id="about-hero" style={{ backgroundColor: CREAM }}>
          <div className={`${sectionWrap} pt-10 pb-14 sm:pt-14 lg:py-16 short:py-10 grid lg:grid-cols-[1fr_1.1fr] gap-10 lg:gap-14 items-center`}>
            <div className="text-center lg:text-left">
              <GoogleStars onLight className="mb-5 mx-auto lg:mx-0" />
              <p className={eyebrow} style={{ color: GREEN }}>{c.hero.eyebrow}</p>
              <h1 className="text-[2.6rem] sm:text-6xl short:text-[3.4rem] font-extrabold tracking-tight leading-[1.02] mb-5" style={{ color: INK }}>
                {c.hero.line1} <span style={{ color: GREEN }}>{c.hero.highlight}</span>
              </h1>
              <p className="text-[18px] sm:text-xl leading-relaxed max-w-[520px] mb-8 mx-auto lg:mx-0" style={{ color: MUTED }}>
                {c.hero.intro}
              </p>
              <ul className="grid grid-cols-3 max-w-[520px] mx-auto lg:mx-0 text-left" style={{ backgroundColor: CREAM }}>
                {facts.map((f, i) => (
                  <li key={f.small} className={`pt-5 ${i ? 'pl-4 sm:pl-6' : ''}`} style={i ? { borderLeft: `1px solid ${LINE}` } : undefined}>
                    <p className="flex items-center gap-1.5 text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: INK }}>
                      {f.google && <GoogleLogo size={20} />}{f.big}
                    </p>
                    <p className="mt-0.5 text-[13px] sm:text-sm font-semibold" style={{ color: MUTED }}>{f.small}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative">
              <div className="relative rounded-[28px] overflow-hidden aspect-[4/3] shadow-[0_24px_60px_-28px_rgba(42,16,35,0.45)]" style={{ backgroundColor: LINE }}>
                <Image
                  src={c.hero.photo.src}
                  alt={c.hero.photo.alt}
                  fill
                  priority
                  quality={90}
                  sizes="(max-width: 1024px) 100vw, 640px"
                  className="object-cover"
                  style={{ objectPosition: c.hero.photo.pos ?? 'center' }}
                />
              </div>
              <div className="absolute -bottom-6 left-4 sm:left-6 lg:-left-6 flex items-center gap-3 rounded-[22px] px-4 py-3 bg-white shadow-[0_12px_32px_-12px_rgba(42,16,35,0.35)]">
                <span className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: GREEN }}>
                  <ShieldCheck size={20} style={{ color: CREAM }} aria-hidden />
                </span>
                <span className="leading-tight">
                  <span className="block text-[15px] font-extrabold" style={{ color: INK }}>Insured</span>
                  <span className="block text-[13px] font-medium" style={{ color: MUTED }}>CGL for damage to property</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Our story */}
        <section style={{ backgroundColor: CREAM }}>
          <div className={`${sectionWrap} py-10 lg:py-16 grid md:grid-cols-[1.1fr_0.9fr] gap-12 lg:gap-16 items-center`}>
            <FadeIn>
              <div>
                <p className={eyebrow} style={{ color: GREEN }}>{c.story.eyebrow}</p>
                <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.05] mb-7" style={{ color: INK }}>
                  {c.story.heading} <span style={{ color: GREEN }}>{c.story.highlight}</span>
                </h2>
                <div className="flex flex-col gap-5 text-[17px] sm:text-lg leading-relaxed" style={{ color: INK }}>
                  {c.story.paragraphs.map(p => <p key={p}>{p}</p>)}
                </div>
              </div>
            </FadeIn>
            <FadeIn delay={120}>
              <div className="relative rounded-[28px] overflow-hidden aspect-[4/5] max-w-[460px] mx-auto md:ml-auto" style={{ backgroundColor: LINE }}>
                <Image src={c.story.photo.src} alt={c.story.photo.alt} fill sizes="(max-width: 768px) 100vw, 460px" className="object-cover" style={{ objectPosition: c.story.photo.pos ?? 'center' }} />
              </div>
            </FadeIn>
          </div>
        </section>

        {/* What we stand for, each with a photo */}
        <section style={{ backgroundColor: CREAM }}>
          <div className={`${sectionWrap} py-10 lg:py-14`}>
            <FadeIn>
              <p className={`${eyebrow} text-center`} style={{ color: GREEN }}>{c.values.eyebrow}</p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-center mb-10 sm:mb-14" style={{ color: INK }}>{c.values.heading}</h2>
            </FadeIn>
            <ul className="grid md:grid-cols-3 gap-6">
              {c.values.items.map(({ icon, title, text, photo }, i) => {
                const Icon = ICONS[icon] ?? Clock
                return (
                <li key={title}>
                  <FadeIn delay={i * 100} className="h-full">
                    <div className="h-full rounded-[28px] overflow-hidden flex flex-col" style={{ backgroundColor: '#FFFFFF' }}>
                      <div className="relative aspect-[4/3]" style={{ backgroundColor: LINE }}>
                        <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" style={{ objectPosition: photo.pos }} />
                        <span className="absolute left-4 -bottom-6 w-12 h-12 rounded-[22px] flex items-center justify-center" style={{ backgroundColor: GREEN }}>
                          <Icon size={22} style={{ color: CREAM }} aria-hidden />
                        </span>
                      </div>
                      <div className="p-6 pt-10">
                        <h3 className="text-xl font-extrabold mb-2" style={{ color: INK }}>{title}</h3>
                        <p className="text-base leading-relaxed" style={{ color: MUTED }}>{text}</p>
                      </div>
                    </div>
                  </FadeIn>
                </li>
              )})}
            </ul>
            <div className="mt-8 flex flex-col items-center gap-2 text-center">
              <p className="flex items-center justify-center gap-2 text-base font-semibold" style={{ color: INK }}>
                <ShieldCheck size={20} style={{ color: GREEN }} aria-hidden /> CGL insurance for property damage on every move
              </p>
              <p className="flex items-center justify-center gap-2 text-[15px]" style={{ color: MUTED }}>
                <HardHat size={18} style={{ color: GREEN }} aria-hidden /> {WORKSAFEBC_STATEMENT}
              </p>
            </div>
          </div>
        </section>

        {/* How a move with us works, step by step */}
        <section style={{ backgroundColor: CREAM }}>
          <div className={`${sectionWrap} py-10 lg:py-14 grid lg:grid-cols-[0.85fr_1.15fr] gap-10 lg:gap-16`}>
            <FadeIn>
              <p className={eyebrow} style={{ color: GREEN }}>{c.process.eyebrow}</p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.1] mb-5" style={{ color: INK }}>
                {c.process.heading}
              </h2>
              <p className="text-[17px] leading-relaxed mb-8" style={{ color: MUTED }}>
                {c.process.intro}
              </p>
              <ul className="rounded-[22px] px-5 py-1" style={{ backgroundColor: '#F7EFDD' }}>
                {c.process.included.map((item, n) => (
                  <li key={item} className="py-3 text-[16px] font-semibold" style={{ color: INK, borderTop: n ? `1px solid ${LINE}` : undefined }}>{item}</li>
                ))}
              </ul>
            </FadeIn>
            <ol className="flex flex-col gap-4">
              {c.process.steps.map((st, i) => (
                <li key={st.title}>
                  <FadeIn delay={i * 80}>
                    <div className="flex gap-5 rounded-[28px] p-6 sm:p-7 " style={{ backgroundColor: '#F7EFDD' }}>
                      <span className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 text-lg font-extrabold" style={{ backgroundColor: '#EDE0C6', color: GREEN }}>{i + 1}</span>
                      <div>
                        <h3 className="text-lg sm:text-xl font-extrabold mb-1.5" style={{ color: INK }}>{st.title}</h3>
                        <p className="text-base leading-relaxed" style={{ color: MUTED }}>{st.text}</p>
                      </div>
                    </div>
                  </FadeIn>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* The crew in action: swipe row on phones, grid on desktop */}
        <section style={{ backgroundColor: CREAM }}>
          <div className={`${sectionWrap} pt-10 lg:pt-14`}>
            <FadeIn>
              <p className={eyebrow} style={{ color: GREEN }}>{c.gallery.eyebrow}</p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-8" style={{ color: INK }}>{c.gallery.heading}</h2>
            </FadeIn>
          </div>
          <ul className="flex lg:grid lg:grid-cols-4 gap-4 lg:gap-5 overflow-x-auto snap-x snap-mandatory px-6 pb-10 lg:pb-14 scroll-px-6 max-w-6xl 3xl:max-w-7xl mx-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {c.gallery.photos.map((g, i) => (
              <li key={g.src} className="snap-start shrink-0 w-[72vw] max-w-[300px] lg:w-auto lg:max-w-none">
                <FadeIn delay={i * 80}>
                  <figure className="relative aspect-[3/4] rounded-[22px] overflow-hidden group" style={{ backgroundColor: LINE }}>
                    <Image src={g.src} alt={g.alt} fill sizes="(max-width: 1024px) 72vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-105" style={{ objectPosition: g.pos, filter: g.brightness ? `brightness(${g.brightness})` : undefined }} />
                    <figcaption className="absolute inset-x-0 bottom-0 p-4 pt-12 text-[15px] font-bold" style={{ color: '#FFFFFF', background: 'linear-gradient(to top, rgba(0,0,0,0.7), transparent)' }}>
                      {g.caption}
                    </figcaption>
                  </figure>
                </FadeIn>
              </li>
            ))}
          </ul>
        </section>

        <MovingReviews />

        <MovingClose
          heading={c.close.heading}
          text={c.close.text}
          art="mascot"
        />
      </main>

      <Footer />
      <StickyCallBar watchId="about-hero" quoteHref={MOVE_BOOK_HREF} />
    </div>
  )
}

import Image from 'next/image'
import Navbar from '@/components/landing/Navbar'
import Footer from '@/components/landing/Footer'
import HomeSections from '@/components/landing/HomeSections'
import BookingStart from '@/components/moving/BookingStart'
import MascotCouch from '@/components/landing/MascotCouch'
import GoogleStars from '@/components/GoogleStars'
import type { HomeContent } from '@/lib/pages'


/** Headlines use the site's display face (Bodoni Moda, loaded in the root layout) */
const headline = { className: 'font-display' }

/**
 * The homepage. Its text comes from content/pages/home.json (editable in the CMS); layout, photos and the mascot stay here.
 * `headlineFont` / `accentFont` override the H1 typeface or just its last word (used only by the temporary /type-compare preview)
 */
export default function Hero({ content: c, headlineFont, accentFont }: { content: HomeContent; headlineFont?: string; accentFont?: string }) {
  return (
    <div className="flex flex-col min-h-screen" style={{ backgroundColor: '#FFFFFF' }}>

      <Navbar />

      <main className="flex-1">

        {/* Hero.
            Phones and tablets: a centred headline, the truck photo in its own rounded window, the purple quote card overlapping
            its lower edge, the mascot under it.
            Desktop (lg+): two columns. Left (~45%): rating, headline, description and the quote form; right (~55%): the truck photo.
            The form never overlaps the photo; the mascot lives in the next section on desktop. */}
        <section style={{ backgroundColor: '#FFFFFF' }}>
          <div className="max-w-6xl 3xl:max-w-7xl lg:max-w-[1320px] 3xl:max-w-[1320px] mx-auto px-5 sm:px-6 lg:px-8 pt-4 sm:pt-10 lg:pt-10 pb-2 lg:pb-14 lg:grid lg:grid-cols-[minmax(0,45fr)_minmax(0,55fr)] lg:gap-x-14 xl:gap-x-16 lg:items-center">
            {/* Left column on desktop; on phones and tablets these simply stack */}
            <div>
            <div className="flex justify-center lg:justify-start mb-2.5 lg:mb-3"><GoogleStars onLight label="4.8 on Google" /></div>
            {/* The page's H1: the search people make */}
            <h1 className={`${headlineFont ?? headline.className} text-center lg:text-left font-bold leading-[1.08] tracking-[-0.02em] text-[clamp(2.3rem,6vw,4.4rem)] lg:text-[clamp(2.75rem,4.3vw,4.25rem)] lg:leading-[1.04] lg:[text-wrap:balance]`} style={{ color: '#2A1023' }}>
              {c.hero.line1} <span className={accentFont} style={{ color: '#431858' }}>{c.hero.highlight}</span>
            </h1>
            <p className="mt-2.5 lg:mt-4 mx-auto lg:mx-0 max-w-[580px] lg:max-w-[500px] text-center lg:text-left text-[15px] sm:text-[19px] lg:text-[18px] leading-[1.45] sm:leading-snug lg:leading-relaxed" style={{ color: '#655560' }}>
              {c.hero.intro}
            </p>

            <div className="relative z-20 mt-5 lg:mt-8 max-w-[760px] lg:max-w-none mx-auto w-full flex flex-col">
              {/* Phones and tablets: the truck in its own rounded window, with the quote card overlapping its lower edge a little */}
              <div className="relative -mx-3 sm:-mx-4 h-[205px] min-[400px]:h-[220px] sm:h-[320px] rounded-[26px] overflow-hidden lg:hidden" style={{ backgroundColor: '#EBE2D6' }}>
                <Image src="/hero-truck-home-natural.jpg" alt="Stonegate Moving Solutions truck outside a home" fill priority quality={85} sizes="(max-width: 1023px) 100vw, 1px" className="object-cover object-[60%_70%]" />
              </div>
              {/* The quote card on purple. Desktop: the full width of the left column, subtle corners, no shadow */}
              <div className="relative z-10 -mt-6 mx-1 sm:mx-6 lg:mx-0 lg:mt-0 lg:max-w-[500px] rounded-[20px] lg:rounded-[16px] overflow-hidden shadow-[0_10px_24px_-18px_rgba(42,16,35,0.4)] lg:shadow-none" style={{ backgroundColor: '#431858', color: '#FFFFFF' }}>
                <div className="px-3 sm:px-8 lg:px-3.5 xl:px-4 pt-3 sm:pt-5 lg:pt-3 pb-2 sm:pb-4 lg:pb-2.5">
                  <BookingStart center />
                </div>
              </div>
            </div>
            {/* Phones and tablets: the mascot rolls a couch along right under the card, overlapping the top of the next section */}
            <div className="relative z-10 -mb-[34px] translate-y-[14px] lg:hidden">
              <MascotCouch />
            </div>
            </div>

            {/* Desktop: the truck photo in the right column, 500-540px tall */}
            <div className="hidden lg:block relative h-[500px] xl:h-[540px] rounded-[18px] overflow-hidden" style={{ backgroundColor: '#EBE2D6' }}>
              <Image src="/hero-truck-home-natural.jpg" alt="Stonegate Moving Solutions truck outside a home" fill priority quality={88} sizes="(min-width: 1024px) 700px, 1px" className="object-cover object-[97%_60%] xl:object-[92%_60%]" />
            </div>
          </div>
        </section>

        <HomeSections content={c} />

      </main>

      <Footer />
    </div>
  )
}

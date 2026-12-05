import Image from 'next/image'
import Navbar from '@/components/landing/Navbar'
import Footer from '@/components/landing/Footer'
import HomeSections from '@/components/landing/HomeSections'
import BookingStart from '@/components/moving/BookingStart'
import { Montserrat } from 'next/font/google'
import GoogleStars from '@/components/GoogleStars'



/** Headlines: a bold geometric sans, in the spirit of Coca-Cola's headline face */
const headline = Montserrat({ subsets: ['latin'], weight: ['700', '800'] })

/** `headlineFont` / `accentFont` override the H1 typeface or just its last word (used only by the temporary /type-compare preview) */
export default function Hero({ headlineFont, accentFont }: { headlineFont?: string; accentFont?: string } = {}) {
  return (
    <div className="flex flex-col min-h-screen" style={{ backgroundColor: '#F9F1EA' }}>

      <Navbar />

      <main className="flex-1">

        {/* Hero: one composition. The real truck photo runs edge to edge; the headline sits on it, left-aligned, over a
            burgundy fade. Phones: the quote form is attached directly under the photo on a burgundy band.
            Desktop: the intro and quote form sit on the photo with the headline. */}
        <section className="relative" style={{ backgroundColor: '#3D142B' }}>
          <div className="relative h-[340px] sm:h-[460px] lg:h-[min(640px,calc(100svh-68px))] lg:min-h-[540px]">
            <Image src="/hero-truck-home-natural.jpg" alt="Stonegate Moving Solutions truck outside a home" fill priority quality={88} sizes="100vw" className="object-cover object-[96%_60%] lg:object-[85%_62%]" />
            {/* Desktop: the words sit on a solid burgundy block laid over the left of the photo */}
            <div className="absolute inset-y-0 left-0 hidden lg:flex w-[min(50%,680px)] items-center" style={{ backgroundColor: '#3D142B' }}>
              <div className="w-full pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))] pr-12">
                <GoogleStars label="4.9 on Google" className="mb-5" />
                {/* The page's H1: the search people make */}
                <h1 className={`${headlineFont ?? headline.className} font-extrabold leading-[0.96] tracking-[-0.035em] text-[clamp(3.6rem,4.8vw,5.2rem)]`} style={{ color: '#FFFFFF' }}>
                  Professional Movers in <span className={accentFont}>Vancouver</span>
                </h1>
                <p className="mt-6 max-w-[500px] text-[19px] leading-relaxed" style={{ color: 'rgba(255,255,255,0.86)' }}>
                  Local moving company providing house, apartment, condo and commercial moving services across Metro Vancouver.
                </p>
                <div className="mt-8 max-w-[520px]"><BookingStart hideTitle /></div>
              </div>
            </div>
          </div>
          {/* Phones and tablets: the intro and the quote form, attached straight under the photo */}
          <div className="lg:hidden relative -mt-5 sm:-mt-6">
            <div className="relative px-5 sm:px-6 pt-3" style={{ backgroundColor: '#3D142B' }}>
            <svg aria-hidden viewBox="0 0 390 40" preserveAspectRatio="none" className="absolute left-0 -top-[39px] w-full h-[40px] block"><path d="M0 40V4C60 -2 120 4 180 14S300 18 390 36V40Z" fill="#3D142B" /></svg>
              <GoogleStars label="4.9 on Google" className="mb-1.5" />
              <h1 className={`${headlineFont ?? headline.className} font-extrabold leading-[0.98] tracking-[-0.035em] text-[clamp(2rem,7.6vw,2.8rem)]`} style={{ color: '#FFFFFF' }}>
                Professional Movers in <span className={accentFont}>Vancouver</span>
              </h1>
            </div>
          </div>
          <div className="lg:hidden max-w-6xl mx-auto px-5 sm:px-6 pt-2 pb-4">
            <p className="text-[14px] sm:text-[16px] leading-snug" style={{ color: 'rgba(255,255,255,0.82)' }}>
              Local moving company providing house, apartment, condo and commercial moving services across Metro Vancouver.
            </p>
            <div className="mt-3"><BookingStart hideTitle /></div>
          </div>
        </section>

        <HomeSections />

      </main>

      <Footer />
    </div>
  )
}

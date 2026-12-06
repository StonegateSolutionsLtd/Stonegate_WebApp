import type { Metadata } from 'next'
import { Playfair_Display, Cormorant_Garamond, Bodoni_Moda, Marcellus, DM_Serif_Display, Montserrat } from 'next/font/google'

/** TEMPORARY: compare luxury headline fonts. Delete this folder once a font is chosen. */
export const metadata: Metadata = { title: 'Font preview', robots: { index: false, follow: false } }

const playfair = Playfair_Display({ subsets: ['latin'], weight: ['600'] })
const cormorant = Cormorant_Garamond({ subsets: ['latin'], weight: ['600'] })
const bodoni = Bodoni_Moda({ subsets: ['latin'], weight: ['600'] })
const marcellus = Marcellus({ subsets: ['latin'], weight: ['400'] })
const dmSerif = DM_Serif_Display({ subsets: ['latin'], weight: ['400'] })
const montserrat = Montserrat({ subsets: ['latin'], weight: ['700'] })

const OPTIONS = [
  { n: 1, name: 'Playfair Display', note: 'Classic luxury serif, elegant but still easy to read', cls: playfair.className, size: '1em' },
  { n: 2, name: 'Cormorant Garamond', note: 'The most refined and delicate, boutique feel', cls: cormorant.className, size: '1.12em' },
  { n: 3, name: 'Bodoni Moda', note: 'Fashion-magazine look, high contrast', cls: bodoni.className, size: '1em' },
  { n: 4, name: 'Marcellus', note: 'Engraved, Roman-inscription style, like upscale real estate', cls: marcellus.className, size: '0.95em' },
  { n: 5, name: 'DM Serif Display', note: 'Bold and warm serif, luxury but friendly', cls: dmSerif.className, size: '1em' },
  { n: 6, name: 'Montserrat (before)', note: 'What the site used before today, for comparison', cls: montserrat.className, size: '1em' },
]

export default function FontPreview() {
  return (
    <main className="min-h-screen px-5 py-10" style={{ backgroundColor: '#FFFFFF', color: '#1E1530' }}>
      <div className="max-w-4xl mx-auto flex flex-col gap-6">
        {OPTIONS.map(o => (
          <section key={o.n} className="rounded-[26px] p-6 sm:p-10 text-center" style={{ border: '1px solid #E6DFF0' }}>
            <p className="text-[13px] font-bold uppercase tracking-[0.12em]" style={{ color: '#8A82A0' }}>{o.n}. {o.name}</p>
            <p className="text-[14px] mt-1" style={{ color: '#5F5870' }}>{o.note}</p>
            <p className={`${o.cls} mt-5 leading-[1.08] text-[clamp(2.3rem,6vw,4rem)]`} style={{ fontSize: undefined, letterSpacing: '-0.01em' }}>
              <span style={{ fontSize: o.size }}>Professional Movers in <span style={{ color: '#4B1D8F' }}>Vancouver</span></span>
            </p>
            <p className={`${o.cls} mt-6 text-[clamp(1.6rem,3.5vw,2.4rem)] leading-tight`}>
              <span style={{ fontSize: o.size }}>What Our Customers Say</span>
            </p>
          </section>
        ))}
      </div>
    </main>
  )
}

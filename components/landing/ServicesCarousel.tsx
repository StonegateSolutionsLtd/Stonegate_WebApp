import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export interface ServiceCard {
  href: string
  kind: 'Moving'
  name: string
  text: string
  image: { src: string; alt: string; pos?: string; brightness?: number }
}

const GREEN = '#4B1D8F'
const MUTED = '#5F5870'

// Up to four cards sit in one row on desktop
const ONE_ROW: Record<number, string> = { 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4' }

/** Service cards: a swipe row on phones and tablets; on desktop one row of up to four, otherwise centred rows of four (of three when that fills every row) */
export default function ServicesCarousel({ cards, label }: { cards: ServiceCard[]; label: string }) {
  const oneRow = ONE_ROW[cards.length]
  const rowsOfThree = cards.length % 4 !== 0 && cards.length % 3 === 0
  const desktop = oneRow
    ? `lg:grid ${oneRow} lg:overflow-visible lg:max-w-6xl 3xl:max-w-7xl lg:mx-auto`
    : 'lg:flex-wrap lg:justify-center lg:overflow-visible lg:gap-y-6 lg:max-w-6xl 3xl:max-w-7xl lg:mx-auto'
  return (
    <div>
      <ul
        className={`flex gap-4 lg:gap-6 overflow-x-auto snap-x snap-mandatory pt-2 pb-5 px-4 sm:px-6 scroll-px-4 sm:scroll-px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${desktop}`}
        aria-label={label}
      >
        {cards.map(c => (
          <li key={c.href} className={`snap-start shrink-0 w-[84vw] max-w-[400px] sm:w-[400px] lg:max-w-none ${oneRow ? 'lg:w-auto' : rowsOfThree ? 'lg:w-[calc((100%-4.5rem)/3)]' : 'lg:w-[calc((100%-6rem)/4)]'}`}>
            <Link href={c.href} className="group h-full flex flex-col rounded-[24px] overflow-hidden transition-transform hover:-translate-y-0.5" style={{ backgroundColor: '#F6F2FC' }}>
              <span className="relative block aspect-[16/10]" style={{ backgroundColor: '#E6DFF0' }}>
                <Image
                  src={c.image.src}
                  alt={c.image.alt}
                  fill
                  sizes="(min-width: 1024px) 420px, 84vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  style={{ objectPosition: c.image.pos ?? 'center', filter: c.image.brightness ? `brightness(${c.image.brightness})` : undefined }}
                />
              </span>
              <span className="flex items-start gap-3 p-5 pb-6">
                <span className="min-w-0">
                  <span className="block text-[13px] font-bold mb-1" style={{ color: MUTED }}>{c.kind}</span>
                  <h3 className="font-display text-[19px] leading-snug" style={{ color: '#1E1530' }}>{c.name}</h3>
                  <span className="block mt-1.5 text-[14px] lg:text-[15px] leading-relaxed line-clamp-4" style={{ color: MUTED }}>{c.text}</span>
                </span>
                <span className="ml-auto shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition-colors group-hover:bg-[#4B1D8F] group-hover:text-white" style={{ backgroundColor: '#EEE7FA', color: GREEN }} aria-hidden>
                  <ArrowRight size={17} />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

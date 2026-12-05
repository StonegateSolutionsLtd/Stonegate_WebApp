/**
 * The Stonegate brand kit, taken from the homepage: white pages, soft lavender cards, Stonegate purple for brand
 * panels and details, orange as the spark, and bold geometric headlines (h1/h2 get the face from globals.css).
 * Pages share these pieces, not their layouts.
 */

export const PURPLE = '#3D142B'
export const PURPLE_DEEP = '#3D142B'
export const LAVENDER = '#F1E4D5'
export const CARD = '#F6ECE1'
export const WHITE = '#FFFFFF'
export const INK = '#241E23'
export const MUTED = '#6A5562'
/** Near Black: text and the "depth" colour (closing panels, admin sidebar) */
export const NAVY = '#3D142B'
/** Copper: the accent (buttons on dark or plum panels, accent words, the house) */
export const ORANGE = '#C5A477'
export const ORANGE_DEEP = '#3D142B'
/** Light copper for accent words on near-black panels */
export const PURPLE_ON_NAVY = '#3D142B'
export const SILVER = '#EADBC9'
export const LINE = '#E9D9C6'
/** Soft text on purple panels */
export const ON_PURPLE = 'rgba(255,255,255,0.82)'

export const wrap = 'max-w-6xl 3xl:max-w-7xl mx-auto px-5 sm:px-6 3xl:px-8'
/** Section headline sizes */
export const h2Size = 'text-[clamp(1.6rem,2.8vw,2.4rem)] leading-[1.1]'
export const h2Small = 'text-[clamp(1.4rem,2.3vw,2rem)] leading-[1.12]'
/** Buttons: .sg-btn (globals.css) gives the shape; these give size */
export const btn = 'inline-flex items-center justify-center gap-2 whitespace-nowrap sg-btn min-h-[52px] px-7 text-[15px] sm:text-[16px] font-bold'
export const btnPrimary = `${btn} hover:bg-[#2B0D1F]`
export const btnOutline = `${btn} border-2 border-[#3D142B] hover:bg-[#F1E4D5]`
export const btnOrange = `${btn} hover:bg-[#2B0D1F]`

/** A small plain label over a headline (no dots, no all-caps) */
export function Kicker({ children, light = false, className = '' }: { children: React.ReactNode; light?: boolean; className?: string }) {
  return (
    <p className={`mb-2 text-[15px] font-semibold ${className}`} style={{ color: light ? 'rgba(255,255,255,0.8)' : '#183B30' }}>
      {children}
    </p>
  )
}

/** A centred headline with one line under it */
export function Intro({ title, text, kicker, light = false, className = '' }: { title: React.ReactNode; text?: React.ReactNode; kicker?: React.ReactNode; light?: boolean; className?: string }) {
  return (
    <div className={`max-w-[720px] mx-auto text-center mb-7 lg:mb-10 ${className}`}>
      {kicker && <Kicker light={light}>{kicker}</Kicker>}
      <h2 className={h2Size} style={{ color: light ? WHITE : INK }}>{title}</h2>
      {text && <p className="mt-3 text-[16px] sm:text-[17px] leading-relaxed" style={{ color: light ? ON_PURPLE : MUTED }}>{text}</p>}
    </div>
  )
}

/** Round icon chip: lavender with a purple icon (or purple with white, `solid`) */
export function IconChip({ children, solid = false, size = 44 }: { children: React.ReactNode; solid?: boolean; size?: number }) {
  return (
    <span aria-hidden className="shrink-0 rounded-full flex items-center justify-center" style={{ width: size, height: size, backgroundColor: solid ? PURPLE : LAVENDER, color: solid ? WHITE : PURPLE }}>
      {children}
    </span>
  )
}

export function Stars({ size = 18 }: { size?: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-hidden>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24"><path fill="#C5A477" d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" /></svg>
      ))}
    </span>
  )
}

export const initials = (n: string) => n.split(' ').filter(Boolean).map(w => w[0]?.toUpperCase()).slice(0, 2).join('')

/** The house from the truck: a white house with its orange door open, at the end of an orange path */
export function HouseMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 240" className={className} aria-hidden>
      <path d="M8 214 C 90 196, 150 226, 228 206 S 300 196, 316 200" fill="none" stroke="#E7C9A2" strokeWidth="14" strokeLinecap="round" />
      <path d="M150 196V110l70-58 70 58v86z" fill={WHITE} />
      <path d="M128 118l92-76 92 76" fill="none" stroke={WHITE} strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="196" y="126" width="44" height="70" rx="4" fill={NAVY} />
      <path d="M196 126l30 8v70l-30-8z" fill="#E7C9A2" />
      <circle cx="220" cy="168" r="3.5" fill={WHITE} />
      <path d="M104 92l-16-12M112 70l-6-18M96 108l-20 0" stroke="#E7C9A2" strokeWidth="8" strokeLinecap="round" />
    </svg>
  )
}

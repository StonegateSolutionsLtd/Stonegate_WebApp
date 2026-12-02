import Image from 'next/image'
import { Info, Lightbulb, Truck } from 'lucide-react'
import LinkedText from '@/components/moving/LinkedText'
import type { GuideBlock, GuideCredit } from '@/lib/guides'

/** Editorial palette: warm off-white page, near-black text, green for small accents */
export const PAPER = '#FFFFFF'
export const TEXT = '#1E1530'
export const SOFT = '#5E554D'
export const FAINT = '#8A8077'
export const RULE = '#E3DCEC'
export const ACCENT = '#4B1D8F'
export const TINT = '#F3EEFB'

/** Serif for reading; labels, captions, tables and UI stay in the site's sans */
export const serif = 'font-[family-name:var(--font-news)]'
export const label = 'text-[11px] font-bold uppercase tracking-[0.14em]'
export const bodyText = `${serif} text-[19px] sm:text-[20px] leading-[1.72]`

const CALLOUT = {
  crew: { name: 'How Stonegate works', Icon: Truck, bg: TINT, fg: ACCENT },
  tip: { name: 'Worth knowing', Icon: Lightbulb, bg: '#F6F2FC', fg: '#9A6631' },
  note: { name: 'Note', Icon: Info, bg: '#F3F0F8', fg: SOFT },
}

export function Credit({ credit }: { credit: GuideCredit }) {
  return (
    <>Photo: <a href={credit.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:opacity-70">{credit.author}</a> ({credit.license})</>
  )
}

function Caption({ caption, credit }: { caption?: string; credit?: GuideCredit }) {
  if (!caption && !credit) return null
  return (
    <figcaption className="mt-3 text-[13px] leading-snug" style={{ color: SOFT }}>
      {caption}{caption && credit && ' '}{credit && <span style={{ color: FAINT }}><Credit credit={credit} /></span>}
    </figcaption>
  )
}

/** Renders a guide's content blocks as an article column; text accepts inline [link](/path) and **bold** markup */
export default function GuideBody({ blocks }: { blocks: GuideBlock[] }) {
  return (
    <div className="flex flex-col gap-6" style={{ color: TEXT }}>
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'h2':
            return <h2 key={i} id={b.id} className={`font-display text-[1.65rem] sm:text-[2rem] leading-[1.15] mt-10`} style={{ scrollMarginTop: '96px' }}>{b.text}</h2>
          case 'h3':
            return <h3 key={i} className={`font-display text-xl mt-2`}>{b.text}</h3>
          case 'p':
            return <p key={i} className={bodyText}><LinkedText text={b.text} variant="article" /></p>
          case 'list': {
            const Tag = b.ordered ? 'ol' : 'ul'
            return (
              <Tag key={i} className={`${bodyText} flex flex-col gap-2.5 pl-6 ${b.ordered ? 'list-decimal' : 'list-disc'} marker:text-[#4B1D8F]`}>
                {b.items.map(item => <li key={item} className="pl-1.5"><LinkedText text={item} variant="article" /></li>)}
              </Tag>
            )
          }
          case 'checklist':
            return (
              <ul key={i} className="flex flex-col rounded-[22px] px-5 sm:px-6 py-2" style={{ backgroundColor: '#F6F2FC' }}>
                {b.items.map((item, n) => (
                  <li key={item} className={`flex gap-3.5 py-3.5 ${serif} text-[18px] leading-[1.6]`} style={n ? { borderTop: `1px solid ${RULE}` } : undefined}>
                    <span aria-hidden className="font-display shrink-0 w-6 text-[17px] leading-[1.6]" style={{ color: ACCENT }}>{n + 1}</span>
                    <span><LinkedText text={item} variant="article" /></span>
                  </li>
                ))}
              </ul>
            )
          case 'table':
            return (
              <figure key={i} className="my-2">
                <div className="overflow-x-auto rounded-[22px]" style={{ backgroundColor: '#FFFFFF', border: `1px solid ${RULE}` }}>
                  <table className="w-full min-w-[540px] text-left text-[14.5px] leading-snug">
                    <thead style={{ backgroundColor: '#F6F2FC' }}>
                      <tr>{b.head.map(h => <th key={h} scope="col" className={`${label} px-4 py-3`} style={{ color: SOFT }}>{h}</th>)}</tr>
                    </thead>
                    <tbody>
                      {b.rows.map(row => (
                        <tr key={row.join('|')} style={{ borderTop: `1px solid ${RULE}` }}>
                          {row.map((cell, c) => (
                            <td key={c} className={`px-4 py-3.5 align-top ${c === 0 ? 'font-semibold' : ''}`} style={{ color: c === 0 ? TEXT : SOFT }}><LinkedText text={cell} variant="article" /></td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {b.caption && <figcaption className="mt-3 text-[13px] leading-snug" style={{ color: SOFT }}>{b.caption}</figcaption>}
              </figure>
            )
          case 'callout': {
            const { name, Icon, bg, fg } = CALLOUT[b.tone]
            return (
              <aside key={i} className="my-2 rounded-[22px] p-6 sm:p-7" style={{ backgroundColor: bg }}>
                <p className={`${label} mb-3 inline-flex items-center gap-1.5`} style={{ color: fg }}><Icon size={14} aria-hidden /> {name}</p>
                <p className={`font-display text-[1.25rem] leading-snug mb-2`}>{b.title}</p>
                <p className={`${serif} text-[17.5px] leading-[1.65]`} style={{ color: '#3A3448' }}><LinkedText text={b.text} variant="article" /></p>
              </aside>
            )
          }
          case 'quote':
            return (
              <blockquote key={i} className="my-4 pl-6 sm:pl-8 border-l-[3px]" style={{ borderColor: ACCENT }}>
                <p className={`font-display text-[1.6rem] sm:text-[2rem] leading-[1.25]`}>{b.text}</p>
              </blockquote>
            )
          case 'mascot':
            return (
              <figure key={i} className="my-2 flex justify-center">
                <Image src={b.src} alt={b.alt} width={b.width} height={b.height} sizes="320px" className={`h-auto ${b.width > b.height ? 'w-[260px] sm:w-[320px]' : 'w-[180px] sm:w-[210px]'}`} />
              </figure>
            )
          case 'image':
            return (
              <figure key={i} className={`my-3 ${b.portrait ? 'w-full sm:max-w-[400px] mx-auto' : 'lg:-mx-16'}`}>
                <div className={`relative overflow-hidden rounded-[22px] ${b.portrait ? 'aspect-[4/5]' : 'aspect-[3/2]'}`} style={{ backgroundColor: b.portrait ? RULE : '#FFFFFF' }}>
                  <Image src={b.src} alt={b.alt} fill sizes={b.portrait ? '(max-width: 640px) 100vw, 400px' : '(max-width: 1024px) 100vw, 840px'} className={b.portrait ? 'object-cover' : 'object-contain'} />
                </div>
                <Caption caption={b.caption} credit={b.credit} />
              </figure>
            )
        }
      })}
    </div>
  )
}

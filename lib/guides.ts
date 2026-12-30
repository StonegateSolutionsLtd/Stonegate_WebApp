import { cachedCollection, readCollection } from './content'
import { textToBlocks } from './guide-markdown'
import type { Faq } from './seo/site'

/**
 * Moving guides (/guides). Each guide follows one template: one customer question as the H1, a direct answer at the top,
 * practical sections, firsthand notes from our own moves, 2-4 contextual links, sources, a quote CTA and dated trust info.
 *
 * Text fields accept inline links written as [link text](/path) - keep internal links to pages that answer a related question.
 */

export type GuideBlock =
  | { type: 'h2'; text: string; id: string }
  | { type: 'h3'; text: string }
  | { type: 'p'; text: string }
  | { type: 'list'; items: string[]; ordered?: boolean }
  /** Tickable-looking list of things to do */
  | { type: 'checklist'; items: string[] }
  | { type: 'table'; head: string[]; rows: string[][]; caption?: string }
  /** 'crew': firsthand notes from Stonegate moves; 'tip': practical aside; 'note': caveat */
  | { type: 'callout'; tone: 'crew' | 'tip' | 'note'; title: string; text: string }
  | { type: 'image'; src: string; alt: string; caption?: string; credit?: GuideCredit; portrait?: boolean }
  /** Pull quote: one line from the article, set large between paragraphs */
  | { type: 'quote'; text: string }
  /** One of the Stonegate characters (transparent PNG), set small and centred between paragraphs; width/height are the file's pixels */
  | { type: 'mascot'; src: string; alt: string; width: number; height: number }

export interface GuideCredit {
  /** e.g. 'Robert Ashworth / Wikimedia Commons' */
  author: string
  license: string
  href: string
}

export interface Guide {
  slug: string
  /** H1: one clear customer question or topic */
  title: string
  /** <title>, used as is (no brand suffix) so the search phrase fits in about 60 characters */
  metaTitle: string
  /** Meta description: search results, link previews and the /guides cards; under the H1 only when there is no subtitle */
  description: string
  /** Line under the H1, written for readers; falls back to the description */
  subtitle?: string
  /** Short label for the breadcrumb trail */
  short: string
  /** Optional direct answer, set large under the hero photo before the article */
  answer?: string
  hero: { src: string; alt: string; pos?: string; credit?: GuideCredit }
  /** ISO dates. `updated` changes only with a substantive edit; `reviewed` when the facts were last checked */
  published: string
  updated: string
  reviewed: string
  /** Not listed, not in the sitemap and noindex until the missing facts are filled in */
  draft?: boolean
  body: GuideBlock[]
  faqs?: Faq[]
  sources?: { label: string; href: string }[]
  /**
   * Search phrases this guide is written to rank and be cited for, main target first.
   * They are worked into the title, description, headings, FAQs and text, and listed in the Article markup.
   * Commercial "movers in <city>" phrases belong to the service and city pages, not here.
   */
  keywords: string[]
  /** 3-5 one-line facts under the opening answer: the summary answer engines and skimmers lift */
  takeaways: string[]
  /** The 2-4 pages this guide supports */
  related: { href: string; label: string; text: string }[]
}

/**
 * Our own move log, from the job calendar in /admin: one entry per completed move where the home size
 * and the crew that went are both on record. Only the city is kept, never the address.
 * Add hours once they are recorded per job (billed time, not crew pay hours, which include travel).
 */
export interface MoveLogEntry {
  /** YYYY-MM-DD */
  date: string
  from: string
  /** Left out when the drop-off city is not on record */
  to?: string
  /** 0 for a studio */
  bedrooms: number
  /** Recorded as "4+ bedrooms" rather than an exact count */
  bedroomsPlus?: boolean
  crew: 2 | 3 | 4
  /** e.g. '2nd floor, elevator' */
  access?: string[]
  billedHours?: number
}

export const MOVE_LOG: MoveLogEntry[] = [
  { date: '2026-09-27', from: 'Abbotsford', bedrooms: 1, crew: 2 },
  { date: '2026-09-27', from: 'Burnaby', bedrooms: 2, crew: 3 },
  { date: '2026-09-30', from: 'Burnaby', bedrooms: 2, crew: 2 },
  { date: '2026-10-20', from: 'Richmond', bedrooms: 3, crew: 2 },
  { date: '2026-10-26', from: 'Burnaby', to: 'Burnaby', bedrooms: 2, crew: 2, access: ['2nd floor, elevator', '4th floor, elevator'] },
  { date: '2026-10-30', from: 'Burnaby', bedrooms: 2, crew: 2 },
  { date: '2026-10-30', from: 'Coquitlam', bedrooms: 2, crew: 2 },
  { date: '2026-11-02', from: 'Surrey', bedrooms: 3, crew: 4 },
  { date: '2026-11-12', from: 'Maple Ridge', bedrooms: 4, bedroomsPlus: true, crew: 4 },
  { date: '2026-11-14', from: 'Surrey', bedrooms: 3, crew: 3 },
  { date: '2026-11-17', from: 'Maple Ridge', to: 'Maple Ridge', bedrooms: 1, crew: 2, access: ['ground floor', 'ground floor'] },
  { date: '2026-11-19', from: 'Vancouver', bedrooms: 2, crew: 2 },
  { date: '2026-11-19', from: 'North Vancouver', to: 'North Vancouver', bedrooms: 1, crew: 2, access: ['ground floor', 'ground floor'] },
  { date: '2026-11-20', from: 'Surrey', to: 'Langley', bedrooms: 3, crew: 3, access: ['house, ground floor', 'house, ground floor'] },
  { date: '2026-11-20', from: 'Vancouver', bedrooms: 1, crew: 2 },
]

const homeSize = (b: number, plus = false) => (b === 0 ? 'Studio' : plus ? `${b}+ bedroom` : `${b}-bedroom`)
const monthYear = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('en-CA', { month: 'short', year: 'numeric' })

/** The move log as a guide table */
function moveLogTable(): GuideBlock {
  return {
    type: 'table',
    head: ['When', 'Move', 'Home', 'Crew'],
    rows: MOVE_LOG.map(m => [
      monthYear(m.date),
      m.to ? `${m.from} to ${m.to}` : `From ${m.from}`,
      homeSize(m.bedrooms, m.bedroomsPlus) + (m.access ? ` (${m.access.join(' to ')})` : ''),
      `${m.crew} movers`,
    ]),
    caption: `Moves in our job calendar from September to November 2026 where the city, the home size and the crew are all on record (${MOVE_LOG.length} moves). Cities only, never addresses.`,
  }
}
/** Guide content lives in content/guides/<slug>.json, edited by hand or in TinaCMS (/cms). The file name is the slug. */
type StoredBlock =
  | { _template: 'moveLog' }
  | { _template: 'text'; body?: string }
  | { _template: 'table'; head: string[]; rows: { cells?: string[] }[]; caption?: string }
  | ({ _template: Exclude<GuideBlock['type'], 'table'> } & Record<string, unknown>)

/** One stored section as page blocks: a pasted "Text" section becomes its headings, paragraphs and lists */
function toBlocks(b: StoredBlock, usedIds: Set<string>): GuideBlock[] {
  if (b._template === 'text') return textToBlocks(b.body, usedIds)
  const block = toBlock(b)
  if (block.type === 'h2') usedIds.add(block.id)
  return [block]
}

function toBlock(b: Exclude<StoredBlock, { _template: 'text' }>): GuideBlock {
  if (b._template === 'moveLog') return moveLogTable()
  if (b._template === 'table') return { type: 'table', head: b.head, rows: b.rows.map(r => r.cells ?? []), caption: b.caption || undefined }
  const { _template, ...rest } = b
  // An H2 saved without an anchor id gets one from its text, so #links and the page still work
  if (_template === 'h2' && !rest.id) {
    rest.id = String(rest.text ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section'
  }
  return { type: _template, ...rest } as GuideBlock
}

/** A guide as stored in content/guides/<slug>.json */
export type StoredGuide = Omit<Guide, 'slug' | 'body'> & { order?: number; body?: StoredBlock[] }

/** Turns a stored guide into what the page renders (also used by the CMS live preview for unsaved edits) */
export function guideFromStored(slug: string, stored: StoredGuide): Guide {
  const { body, ...rest } = stored
  delete rest.order
  // A guide saved part-way through in the CMS may not have every list yet: the page always gets arrays
  return {
    ...rest,
    slug,
    keywords: rest.keywords ?? [],
    takeaways: rest.takeaways ?? [],
    faqs: rest.faqs ?? [],
    sources: rest.sources ?? [],
    related: rest.related ?? [],
    body: (() => { const usedIds = new Set<string>(); return (body ?? []).flatMap(b => toBlocks(b, usedIds)) })(),
  }
}

/** All guides (drafts included), in their display order */
export const getGuides = cachedCollection('guides', (): Guide[] => {
  return readCollection<StoredGuide>('guides')
    .map(stored => ({ order: stored.order ?? 1000, guide: guideFromStored(stored.slug, stored) }))
    .sort((a, b) => a.order - b.order || b.guide.published.localeCompare(a.guide.published))
    .map(x => x.guide)
})

export function getGuide(slug: string): Guide | undefined {
  return getGuides().find(g => g.slug === slug)
}

export function publishedGuides(): Guide[] {
  return getGuides().filter(g => !g.draft)
}

export function guidePath(g: Guide) {
  return `/guides/${g.slug}`
}

/** Rough reading time from all the text in the guide */
export function readingMinutes(g: Guide) {
  const text = [g.answer ?? '', ...g.body.flatMap(b => {
    switch (b.type) {
      case 'list': case 'checklist': return b.items
      case 'table': return b.rows.flat()
      case 'callout': return [b.title, b.text]
      case 'image': return [b.caption ?? '']
      case 'mascot': return []
      default: return [b.text]
    }
  })].join(' ')
  return Math.max(2, Math.round(text.split(/\s+/).length / 220))
}


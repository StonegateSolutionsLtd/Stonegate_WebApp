import type { GuideBlock } from './guides'

/**
 * A guide's "Text" section holds a whole article (or part of one) as simple text markup, usually pasted from
 * Word or Google Docs (the CMS paste box converts the formatting, see tina/fields/htmlToText.ts):
 *
 *   ## Section heading            ### Subheading
 *   A paragraph. Lines next to each other join; a blank line starts a new paragraph.
 *   - bullet                      1. numbered item
 *   > quote                       | Table | header |   (first row is the header)
 *   [link text](/path)  **bold**  (inside any text)
 *
 * It becomes the same blocks the hand-built guides use, so the article looks like every other guide.
 */

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const plain = (text: string) => text.replace(/\*\*/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').trim()

const BULLET = /^\s*[-*•]\s+(.*)$/
const NUMBERED = /^\s*\d+[.)]\s+(.*)$/
const TABLE_ROW = /^\s*\|(.*)\|\s*$/
const TABLE_DIVIDER = /^\s*\|?[\s:|-]+\|?\s*$/

export function textToBlocks(source: string | undefined, usedIds: Set<string> = new Set()): GuideBlock[] {
  const out: GuideBlock[] = []
  const lines = (source ?? '').replace(/\r\n?/g, '\n').split('\n')
  let paragraph: string[] = []

  const flush = () => {
    const text = paragraph.join(' ').replace(/\s+/g, ' ').trim()
    if (text) out.push({ type: 'p', text })
    paragraph = []
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const trimmed = line.trim()

    if (!trimmed) { flush(); continue }

    const heading = trimmed.match(/^(#{1,6})\s+(.*)$/)
    if (heading) {
      flush()
      const text = plain(heading[2])
      if (!text) continue
      if (heading[1].length <= 2) {
        let id = slug(text) || 'section'
        for (let n = 2; usedIds.has(id); n++) id = `${slug(text)}-${n}`
        usedIds.add(id)
        out.push({ type: 'h2', text, id })
      } else {
        out.push({ type: 'h3', text })
      }
      continue
    }

    if (BULLET.test(line) || NUMBERED.test(line)) {
      flush()
      const ordered = NUMBERED.test(line) && !BULLET.test(line)
      const items: string[] = []
      while (i < lines.length && (ordered ? NUMBERED : BULLET).test(lines[i])) {
        items.push(lines[i].match(ordered ? NUMBERED : BULLET)![1].trim())
        i++
      }
      i--
      out.push({ type: 'list', items, ordered })
      continue
    }

    if (trimmed.startsWith('>')) {
      flush()
      const quote: string[] = []
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quote.push(lines[i].trim().replace(/^>\s?/, ''))
        i++
      }
      i--
      out.push({ type: 'quote', text: plain(quote.join(' ')) })
      continue
    }

    if (TABLE_ROW.test(line)) {
      flush()
      const rows: string[][] = []
      while (i < lines.length && TABLE_ROW.test(lines[i])) {
        if (!TABLE_DIVIDER.test(lines[i])) rows.push(lines[i].trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim()))
        i++
      }
      i--
      const [head, ...body] = rows
      if (head) out.push({ type: 'table', head: head.map(plain), rows: body })
      continue
    }

    paragraph.push(trimmed)
  }
  flush()
  return out
}

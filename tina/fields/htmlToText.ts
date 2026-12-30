/**
 * Turns pasted HTML (from Word, Google Docs, Pages or a web page) into the site's simple text markup:
 *   ## Section heading      ### Subheading
 *   - bullet                1. numbered item
 *   > quote                 | table | row |
 *   [link text](/path)      **bold**
 * Runs in the CMS editor (browser). lib/guide-markdown.ts reads the same markup back into page blocks.
 */

// Our own site, its Vercel previews and a local dev server: links to them become site paths (/pricing/moving)
const SITE = /^https?:\/\/((www\.)?stonegatemoving\.com|[a-z0-9-]+\.vercel\.app|localhost(:\d+)?|127\.0\.0\.1(:\d+)?)(?=\/|$)/i
const BULLET_START = /^[\u2022\u00b7\u25aa\u25cf\u2013\-o§]\s+/ // • · ▪ ● – - o §: Word writes list markers as text

function cleanHref(href: string): string {
  let url = href.trim()
  // Google Docs sometimes wraps links: https://www.google.com/url?q=<real>&sa=...
  const g = url.match(/^https?:\/\/www\.google\.com\/url\?q=([^&]+)/)
  if (g) url = decodeURIComponent(g[1])
  // Links to our own site become site paths (/pricing/moving), which the site checks and keeps working on previews
  if (SITE.test(url)) url = url.replace(SITE, '') || '/'
  return url
}

function isBold(el: HTMLElement): boolean {
  const tag = el.tagName
  const weight = el.style?.fontWeight
  if (weight === 'normal' || weight === '400') return false // Google Docs wraps everything in <b style="font-weight:normal">
  if (tag === 'B' || tag === 'STRONG') return true
  return weight === 'bold' || Number(weight) >= 600
}

/** Inline content of an element as text markup */
function inline(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return (node.textContent ?? '').replace(/\u00a0/g, ' ')
  if (node.nodeType !== Node.ELEMENT_NODE) return ''
  const el = node as HTMLElement
  const tag = el.tagName
  if (tag === 'BR') return ' '
  if (tag === 'IMG' || tag === 'STYLE' || tag === 'SCRIPT') return ''
  const inner = Array.from(el.childNodes).map(inline).join('')
  if (tag === 'A') {
    const href = el.getAttribute('href')
    const text = inner.replace(/\s+/g, ' ').trim()
    return href && text && !href.startsWith('#') ? `[${text}](${cleanHref(href)})` : inner
  }
  if (isBold(el)) {
    const t = inner.trim()
    return t ? inner.replace(t, `**${t}**`) : inner
  }
  return inner
}

const squash = (s: string) => s.replace(/\s+/g, ' ').replace(/\*\*\s*\*\*/g, '').trim()

const BLOCK = new Set(['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'TABLE', 'SECTION', 'ARTICLE', 'BODY', 'MAIN', 'HEADER', 'FOOTER'])

function blocks(el: Element, out: string[]): void {
  for (const child of Array.from(el.childNodes)) {
    if (child.nodeType === Node.TEXT_NODE) {
      const t = squash(child.textContent ?? '')
      if (t) out.push(t)
      continue
    }
    if (child.nodeType !== Node.ELEMENT_NODE) continue
    const c = child as HTMLElement
    const tag = c.tagName
    if (/^H[1-6]$/.test(tag)) {
      const t = squash(inline(c)).replace(/\*\*/g, '')
      if (t) out.push(`${tag === 'H1' || tag === 'H2' ? '##' : '###'} ${t}`)
    } else if (tag === 'UL' || tag === 'OL') {
      let n = 1
      const items: string[] = []
      for (const li of Array.from(c.children)) {
        if (li.tagName !== 'LI') continue
        // An item's own text, with any nested list's items following it
        const nested = Array.from(li.querySelectorAll(':scope > ul > li, :scope > ol > li')).map(x => squash(inline(x)))
        const own = squash(Array.from(li.childNodes).filter(x => !(x instanceof HTMLElement && (x.tagName === 'UL' || x.tagName === 'OL'))).map(inline).join(''))
        items.push(`${tag === 'OL' ? `${n++}.` : '-'} ${own}`)
        for (const x of nested) items.push(`${tag === 'OL' ? `${n++}.` : '-'} ${x}`)
      }
      if (items.length) out.push(items.join('\n'))
    } else if (tag === 'BLOCKQUOTE') {
      const t = squash(inline(c))
      if (t) out.push(`> ${t}`)
    } else if (tag === 'TABLE') {
      const rows = Array.from(c.querySelectorAll('tr')).map(tr => Array.from(tr.children).map(td => squash(inline(td)).replace(/\|/g, '/')))
      if (rows.length) out.push(rows.map(r => `| ${r.join(' | ')} |`).join('\n'))
    } else if (tag === 'P' || tag === 'LI') {
      const t = squash(inline(c))
      if (!t) continue
      // Word lists arrive as paragraphs (class MsoListParagraph) with the bullet or number as text
      const isWordList = /MsoList/i.test(c.className) || BULLET_START.test(t)
      const num = t.match(/^(\d+)[.)]\s+/)
      if (isWordList && num) out.push(`${num[1]}. ${t.slice(num[0].length)}`)
      else if (isWordList) out.push(`- ${t.replace(BULLET_START, '')}`)
      else out.push(t)
    } else if (BLOCK.has(tag) || c.querySelector('p, h1, h2, h3, ul, ol, table, div')) {
      blocks(c, out)
    } else {
      const t = squash(inline(c))
      if (t) out.push(t)
    }
  }
}

export function htmlToText(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const out: string[] = []
  blocks(doc.body, out)
  // Consecutive list items (Word sends each as its own paragraph) stay together; other blocks get a blank line
  const listType = (t: string) => (t.startsWith('- ') ? 'bullet' : /^\d+\. /.test(t) ? 'number' : '')
  let text = ''
  out.forEach((t, i) => {
    const same = i > 0 && listType(t) !== '' && listType(t) === listType(out[i - 1].split('\n').pop() ?? '')
    if (i > 0) text += same ? '\n' : '\n\n'
    text += t
  })
  return text.trim()
}

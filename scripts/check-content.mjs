// Checks the content files (content/**/*.json) before a build:
//  - every image path (`src`) points to a file in public/
//  - every internal link (href fields and inline [text](/path) links) points to a page that exists
//
// Production builds stop on a problem, so a broken image or link never reaches the live site.
// Preview builds (the agency's itgrity branch, dev) only print warnings, so editors still see their change.
// Run by hand: node scripts/check-content.mjs
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const CONTENT = path.join(ROOT, 'content')
const PUBLIC = path.join(ROOT, 'public')
const APP = path.join(ROOT, 'app')

const strict = process.env.VERCEL_ENV === 'production' || process.argv.includes('--strict')

/** Pages that exist: static routes from app/ plus one per content document with its own URL */
function knownPaths() {
  const paths = new Set(['/'])
  const walk = dir => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(full)
      else if (/^(page|route)\.(tsx?|jsx?)$/.test(entry.name)) {
        const segments = path.relative(APP, dir).split(path.sep).filter(Boolean)
          .filter(s => !/^\(.*\)$/.test(s)) // route groups don't appear in the URL
        if (segments.some(s => s.startsWith('['))) continue // dynamic: added from content below
        paths.add('/' + segments.join('/'))
      }
    }
  }
  walk(APP)
  const slugs = dir => fs.existsSync(path.join(CONTENT, dir))
    ? fs.readdirSync(path.join(CONTENT, dir)).filter(f => f.endsWith('.json')).map(f => f.replace(/\.json$/, ''))
    : []
  for (const s of slugs('guides')) paths.add(`/guides/${s}`)
  for (const s of slugs('cities')) paths.add(`/locations/${s}`)
  for (const s of slugs('landing')) paths.add(`/${s}`)
  for (const s of slugs('services')) if (!BUILT_IN_SERVICES.has(s)) paths.add(`/${s}`)
  // Redirects in next.config.ts
  paths.add('/pricing').add('/blog')
  return paths
}

/** The 9 original services have route files of their own (lib/moving-services.ts SERVICE_PATHS); others live at /<slug> */
const BUILT_IN_SERVICES = new Set(['local', 'residential', 'commercial', 'office', 'packing', 'apartment', 'long-distance', 'senior', 'specialty'])

const fileSlugs = dir => fs.existsSync(path.join(CONTENT, dir))
  ? fs.readdirSync(path.join(CONTENT, dir)).filter(f => f.endsWith('.json')).map(f => f.replace(/\.json$/, ''))
  : []

const pages = knownPaths()
const problems = []

// New services and landing pages share the top-level /<name> addresses: a name may be used once, and never
// by an existing page (top-level folders in app/)
const topLevelRoutes = new Set(fs.readdirSync(APP, { withFileTypes: true }).filter(d => d.isDirectory() && !d.name.startsWith('[') && !d.name.startsWith('(')).map(d => d.name))
const customServices = fileSlugs('services').filter(s => !BUILT_IN_SERVICES.has(s))
for (const s of [...customServices, ...fileSlugs('landing')]) {
  if (topLevelRoutes.has(s)) problems.push(`/${s}: this name belongs to an existing page; rename the content file`)
}
for (const s of customServices) {
  if (fileSlugs('landing').includes(s)) problems.push(`/${s}: used by both content/services/${s}.json and content/landing/${s}.json`)
}

// City pages on the template need their main text (a city with its own page, like Burnaby, does not)
for (const slug of fileSlugs('cities')) {
  const city = JSON.parse(fs.readFileSync(path.join(CONTENT, 'cities', `${slug}.json`), 'utf8'))
  if (city.movingHref) continue
  for (const key of ['lead', 'moving']) if (!city[key]) problems.push(`content/cities/${slug}.json: "${key}" is empty`)
  if (!city.localTip?.title || !city.localTip?.text) problems.push(`content/cities/${slug}.json: the local tip is empty`)
}

// Links to other documents ({ service: 'content/services/x.json' }, { city: ... }) must point to a file that exists
function checkRef(ref, where) {
  if (!fs.existsSync(path.join(ROOT, ref))) problems.push(`${where}: links to ${ref}, which does not exist`)
}

const isInternal = href => href.startsWith('/') && !href.startsWith('//')
const pagePath = href => href.split(/[?#]/)[0].replace(/\/$/, '') || '/'

function checkLink(href, where) {
  if (!isInternal(href)) return
  const p = pagePath(href)
  if (p.startsWith('/api/') || /\.[a-z0-9]+$/i.test(p)) return // files and APIs are not pages
  if (!pages.has(p)) problems.push(`${where}: link to ${href}, but there is no page at ${p}`)
}

function checkImage(src, where) {
  if (!src || /^https?:\/\//.test(src)) return
  const file = path.join(PUBLIC, decodeURIComponent(src.split(/[?#]/)[0]))
  if (!file.startsWith(PUBLIC) || !fs.existsSync(file)) problems.push(`${where}: image ${src} not found in public/`)
}

const INLINE_LINK = /\[[^\]]+\]\(([^)\s]+)\)/g

// Optional groups are not marked required in the CMS (a half-filled one would lock the page out of the editor),
// so they are checked here: when one is filled in at all, it must be complete
const GROUP_RULES = [
  { when: k => k === 'credit', needs: ['author', 'license', 'href'], what: 'photo credit' },
  { when: k => k === 'source', needs: ['label', 'href'], what: 'source' },
  { when: (k, v) => !('type' in v) && ('src' in v || 'alt' in v), needs: ['src', 'alt'], what: 'photo' },
  { when: (k, v) => k === 'heading' && ('line1' in v || 'line2' in v), needs: ['line1', 'line2'], what: 'headline' },
]

// Items in these lists must have these fields filled in (the CMS cannot require fields inside list items)
const LIST_ITEM_RULES = {
  faqs: ['q', 'a'],
  related: ['href', 'label', 'text'],
  sources: ['label', 'href'],
  included: ['title', 'text'],
  steps: ['verb|title', 'text'],
  trips: ['area', 'out', 'back', 'km'],
  access: ['title', 'text'],
  items: ['title|label', 'text|desc'],
}
// Sections (blocks) by type: what each must contain
const BLOCK_RULES = {
  h2: ['text'], h3: ['text'], p: ['text'], quote: ['text'], list: ['items'], checklist: ['items'],
  text: ['body'], table: ['head'], callout: ['tone', 'title', 'text'], image: ['src', 'alt'], mascot: ['src', 'alt'],
  services: ['heading'], faq: ['heading'], cities: ['heading'], close: ['heading', 'text'],
}
// Same section name, different fields: a landing page's "text" section also needs its heading
const LANDING_BLOCK_RULES = { text: ['heading', 'body'] }

const isEmpty = v => v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0)

function checkListItem(listKey, item, where) {
  const rule = item._template
    ? (where.startsWith('content/landing/') && LANDING_BLOCK_RULES[item._template]) || BLOCK_RULES[item._template]
    : LIST_ITEM_RULES[listKey]
  if (!rule) return
  // "a|b": either field (the same list name is used with different fields on different pages)
  const missing = rule.filter(f => f.split('|').every(alt => isEmpty(item[alt]))).map(f => f.replace('|', ' or '))
  if (missing.length) problems.push(`${where}: missing ${missing.join(', ')}`)
}

function checkGroup(key, obj, where) {
  const filled = Object.values(obj).some(v => v !== '' && v !== null && v !== undefined)
  if (!filled) return
  for (const rule of GROUP_RULES) {
    if (!rule.when(key, obj)) continue
    const missing = rule.needs.filter(f => obj[f] === undefined || obj[f] === null || obj[f] === '')
    if (missing.length) problems.push(`${where}: incomplete ${rule.what}, missing ${missing.join(', ')}`)
  }
}

function visit(value, where, key) {
  if (Array.isArray(value)) {
    value.forEach((v, i) => { if (v && typeof v === 'object' && !Array.isArray(v)) checkListItem(key, v, `${where}[${i}]`) })
    return value.forEach((v, i) => visit(v, `${where}[${i}]`, key))
  }
  if (value && typeof value === 'object') {
    checkGroup(key, value, where)
    // Pasted text ("Text" sections) stores links and images as { type: 'a' | 'img', url }
    if (value.type === 'a' && typeof value.url === 'string') checkLink(value.url, where)
    if (value.type === 'img' && typeof value.url === 'string') checkImage(value.url, where)
    for (const [k, v] of Object.entries(value)) visit(v, `${where}.${k}`, k)
    return
  }
  if (typeof value !== 'string') return
  if (value.startsWith('REPLACE:')) problems.push(`${where}: placeholder text still to fill in ("${value.slice(0, 60)}")`)
  if (key === 'src') checkImage(value, where)
  if ((key === 'service' || key === 'city') && value.startsWith('content/')) checkRef(value, where)
  if (key === 'href' || key === 'movingHref') checkLink(value, where)
  for (const m of value.matchAll(INLINE_LINK)) checkLink(m[1], where)
}

for (const dir of fs.readdirSync(CONTENT, { withFileTypes: true })) {
  if (!dir.isDirectory()) continue
  for (const file of fs.readdirSync(path.join(CONTENT, dir.name))) {
    if (!file.endsWith('.json')) continue
    const rel = `content/${dir.name}/${file}`
    try {
      visit(JSON.parse(fs.readFileSync(path.join(CONTENT, dir.name, file), 'utf8')), rel)
    } catch (e) {
      problems.push(`${rel}: not valid JSON (${e.message})`)
    }
  }
}

if (problems.length) {
  const head = strict ? '✖ Content check failed' : '⚠ Content check found problems'
  console[strict ? 'error' : 'warn'](`\n${head} (${problems.length}):\n${problems.map(p => `  - ${p}`).join('\n')}\n`)
  if (strict) process.exit(1)
} else {
  console.log('✓ Content check: images and internal links OK')
}

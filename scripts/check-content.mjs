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
  // Redirects in next.config.ts
  paths.add('/pricing').add('/blog')
  return paths
}

const pages = knownPaths()
const problems = []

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

function visit(value, where, key) {
  if (Array.isArray(value)) return value.forEach((v, i) => visit(v, `${where}[${i}]`, key))
  if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) visit(v, `${where}.${k}`, k)
    return
  }
  if (typeof value !== 'string') return
  if (key === 'src') checkImage(value, where)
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

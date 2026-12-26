import type { TinaField } from 'tinacms'

/**
 * Field groups reused across collections. Text fields accept the site's inline markup:
 * [link text](/path) for internal links and **bold** - the same syntax the code used before the CMS.
 */

const INLINE_HELP = 'Links: [link text](/path). Bold: **text**.'

/** Internal links must be site paths (/...), external links full https:// URLs */
export function validateHref(value?: string) {
  if (!value) return
  if (value.startsWith('/') || value.startsWith('https://') || value.startsWith('#')) return
  return 'Use a site path starting with / (e.g. /pricing/moving) or a full https:// link'
}

export function inlineText(name: string, label: string, opts: { required?: boolean; multiline?: boolean; description?: string } = {}): TinaField {
  return {
    type: 'string',
    name,
    label,
    required: opts.required,
    description: opts.description ?? INLINE_HELP,
    ui: opts.multiline === false ? undefined : { component: 'textarea' },
  }
}

/**
 * Fields inside an OPTIONAL group (a photo credit, an optional photo, a source) are never marked required:
 * TinaCloud refuses to return a whole document when a required field is missing anywhere in it, so a
 * half-filled credit would lock the page out of the editor. scripts/check-content.mjs requires them instead.
 */
export const creditFields: TinaField[] = [
  { type: 'string', name: 'author', label: 'Author', description: "e.g. 'Robert Ashworth / Wikimedia Commons'. Fill in all three, or leave the credit empty." },
  { type: 'string', name: 'license', label: 'Licence' },
  { type: 'string', name: 'href', label: 'Source link', ui: { validate: validateHref } },
]

export const faqField: TinaField = {
  type: 'object',
  name: 'faqs',
  label: 'FAQs',
  list: true,
  description: 'Shown on the page and in the FAQ structured data. Answer the question in the first sentence.',
  ui: { itemProps: (item: { q?: string }) => ({ label: item?.q || 'New question' }) },
  fields: [
    { type: 'string', name: 'q', label: 'Question', required: true },
    inlineText('a', 'Answer', { required: true }),
  ],
}

/** Alt text is required on every image: it is read by screen readers and search engines */
export const altField: TinaField = {
  type: 'string',
  name: 'alt',
  label: 'Alt text',
  required: true,
  description: 'Describe what the photo shows, in one sentence.',
}

/** A site photo: image, alt text and how it is framed */
export function photoField(name: string, label: string, opts: { required?: boolean; description?: string } = {}): TinaField {
  return {
    type: 'object',
    name,
    label,
    required: opts.required,
    description: opts.description,
    fields: [
      // Required only when the photo itself is (see creditFields for why)
      { type: 'image', name: 'src', label: 'Image', required: opts.required },
      { ...altField, required: opts.required } as TinaField,
      { type: 'string', name: 'pos', label: 'Focus point', description: 'CSS object-position, e.g. "center 40%". Leave empty for centred.' },
      { type: 'number', name: 'brightness', label: 'Brightness boost', description: 'Only for photos taken in low light, e.g. 1.4' },
      { type: 'boolean', name: 'bright', label: 'Bright, sunny photo', description: 'Darkens the hero more behind the headline so it stays readable' },
    ],
  }
}

/**
 * A list of links to other documents (services or cities), stored as [{ service: 'content/services/x.json' }, ...].
 * Picking from the documents themselves means a new service or city shows up here as soon as it exists.
 */
export function refList(name: string, label: string, to: 'service' | 'city', description?: string): TinaField {
  return {
    type: 'object',
    name,
    label,
    list: true,
    description,
    ui: {
      itemProps: (item: Record<string, string | undefined>) => ({
        label: (item?.[to] ?? '').split('/').pop()?.replace(/\.json$/, '') || `Pick a ${to}`,
      }),
    },
    fields: [{ type: 'reference', name: to, label: to === 'service' ? 'Service' : 'City', collections: [to], required: true }],
  }
}

/**
 * Starter values for new documents. Tina will not open a group of fields (the H1, a photo, ...) while any
 * required field is empty, so a new document must start complete: every required field gets one of these.
 * Text starting with "REPLACE:" stops a production deploy (scripts/check-content.mjs), so none can go live.
 */
export const PLACEHOLDER = 'REPLACE:'
export const todo = (what: string) => `${PLACEHOLDER} ${what}`
export const todayIso = () => new Date().toISOString().slice(0, 10)
export const starterPhoto = (src = '/hero-truck-home-natural.jpg') => ({ src, alt: todo('describe what the photo shows') })

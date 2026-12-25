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

export const creditFields: TinaField[] = [
  { type: 'string', name: 'author', label: 'Author', required: true, description: "e.g. 'Robert Ashworth / Wikimedia Commons'" },
  { type: 'string', name: 'license', label: 'Licence', required: true },
  { type: 'string', name: 'href', label: 'Source link', required: true, ui: { validate: validateHref } },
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

export const SERVICE_OPTIONS = [
  { value: 'local', label: 'Local moving' },
  { value: 'residential', label: 'House moving' },
  { value: 'commercial', label: 'Commercial moving' },
  { value: 'office', label: 'Office moving' },
  { value: 'packing', label: 'Packing services' },
  { value: 'apartment', label: 'Apartment & condo moving' },
  { value: 'long-distance', label: 'Long distance moving' },
  { value: 'senior', label: 'Senior moving' },
  { value: 'specialty', label: 'Specialty moving' },
]

/** A site photo: image, alt text and how it is framed */
export function photoField(name: string, label: string, opts: { required?: boolean; description?: string } = {}): TinaField {
  return {
    type: 'object',
    name,
    label,
    required: opts.required,
    description: opts.description,
    fields: [
      { type: 'image', name: 'src', label: 'Image', required: true },
      altField,
      { type: 'string', name: 'pos', label: 'Focus point', description: 'CSS object-position, e.g. "center 40%". Leave empty for centred.' },
      { type: 'number', name: 'brightness', label: 'Brightness boost', description: 'Only for photos taken in low light, e.g. 1.4' },
      { type: 'boolean', name: 'bright', label: 'Bright, sunny photo', description: 'Darkens the hero more behind the headline so it stays readable' },
    ],
  }
}

/** A list of short strings picked from fixed options */
export function pickList(name: string, label: string, options: { value: string; label: string }[], description?: string): TinaField {
  return { type: 'string', name, label, list: true, options, description }
}

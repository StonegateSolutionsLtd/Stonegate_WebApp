import type { Collection, Template } from 'tinacms'
import { CITY_OPTIONS } from './cities-options'
import { faqField, inlineText, photoField, pickList, SERVICE_OPTIONS } from './shared'

/**
 * Landing pages editors create themselves, served at /<file-name>. A hero plus sections picked from the site's
 * existing designs (components/pages/LandingPage.tsx), so new pages always match the rest of the site.
 */

/** Top-level paths that already belong to the site: a landing page must not take one */
const RESERVED = new Set([
  'about', 'admin', 'agent', 'api', 'apartment-moving', 'blog', 'burnaby-movers', 'cms', 'commercial-moving',
  'font-preview', 'guides', 'junk-removal', 'locations', 'long-distance-moving', 'moving', 'office-moving', 'order',
  'packing-services', 'pricing', 'residential-moving', 'reviews', 'senior-moving', 'specialty-moving', 'uploads',
])

const isoDate = (value?: string) => (value && !/^\d{4}-\d{2}-\d{2}$/.test(value) ? 'Use YYYY-MM-DD' : undefined)

const sections: Template[] = [
  {
    name: 'text', label: 'Text (with optional photo)',
    ui: { itemProps: (item: { heading?: string }) => ({ label: `Text: ${item?.heading ?? ''}` }) },
    fields: [
      { type: 'string', name: 'eyebrow', label: 'Small label above the heading' },
      { type: 'string', name: 'heading', label: 'Heading (H2)', required: true },
      inlineText('body', 'Text', { required: true, description: 'Leave an empty line between paragraphs. Links: [link text](/path). Bold: **text**.' }),
      photoField('photo', 'Photo (optional)'),
    ],
  },
  {
    name: 'services', label: 'Service cards',
    ui: { itemProps: (item: { heading?: string }) => ({ label: `Services: ${item?.heading ?? ''}` }) },
    fields: [
      { type: 'string', name: 'heading', label: 'Heading (H2)', required: true },
      pickList('services', 'Services to show', SERVICE_OPTIONS),
    ],
  },
  {
    name: 'price', label: 'Prices (the standard rate block)',
    ui: { itemProps: () => ({ label: 'Prices' }) },
    fields: [{ type: 'string', name: 'note', label: 'Note under the prices (optional)', ui: { component: 'textarea' }, description: 'The rates themselves come from the site and cannot be changed here.' }],
  },
  {
    name: 'reviews', label: 'Google reviews',
    ui: { itemProps: () => ({ label: 'Google reviews' }) },
    fields: [{ type: 'string', name: 'note', label: 'Note', description: 'Shows the real Google reviews used across the site. Nothing to fill in.', ui: { component: () => null } }],
  },
  {
    name: 'faq', label: 'FAQs',
    ui: { itemProps: (item: { heading?: string }) => ({ label: `FAQs: ${item?.heading ?? ''}` }) },
    fields: [{ type: 'string', name: 'heading', label: 'Heading (H2)', required: true }, faqField],
  },
  {
    name: 'cities', label: 'Cities we serve',
    ui: { itemProps: (item: { heading?: string }) => ({ label: `Cities: ${item?.heading ?? ''}` }) },
    fields: [
      { type: 'string', name: 'heading', label: 'Heading (H2)', required: true },
      pickList('cities', 'Cities to link', CITY_OPTIONS),
    ],
  },
  {
    name: 'close', label: 'Closing call to action',
    ui: { itemProps: (item: { heading?: string }) => ({ label: `Call to action: ${item?.heading ?? ''}` }) },
    fields: [
      { type: 'string', name: 'heading', label: 'Heading', required: true },
      { type: 'string', name: 'text', label: 'Text', required: true, ui: { component: 'textarea' } },
    ],
  },
]

export const landingCollection: Collection = {
  name: 'landing',
  label: 'Landing pages',
  path: 'content/landing',
  format: 'json',
  ui: {
    router: ({ document }) => `/${document._sys.filename}`,
    filename: {
      slugify: (values: { title?: string }) => (values?.title ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      description: 'The file name is the URL: /<file-name>, e.g. piano-movers-vancouver. Do not rename a published page.',
    },
  },
  defaultItem: () => ({ draft: true, updated: new Date().toISOString().slice(0, 10), sections: [] }),
  fields: [
    {
      type: 'string', name: 'title', label: 'Page name (e.g. Piano movers in Vancouver)', required: true, isTitle: true,
      ui: {
        validate: (value?: string) => {
          const slug = (value ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
          return RESERVED.has(slug) ? `"/${slug}" is already a page on the site: choose another name` : undefined
        },
      },
    },
    { type: 'string', name: 'metaTitle', label: 'SEO title', required: true },
    { type: 'string', name: 'metaDescription', label: 'Meta description', required: true, ui: { component: 'textarea' } },
    { type: 'string', name: 'keywords', label: 'Target search phrases', list: true },
    { type: 'boolean', name: 'draft', label: 'Draft', description: 'Drafts are noindex and not in the sitemap.' },
    { type: 'string', name: 'updated', label: 'Last substantive update (YYYY-MM-DD)', required: true, ui: { validate: isoDate } },
    {
      type: 'object', name: 'hero', label: 'Hero', required: true, fields: [
        { type: 'string', name: 'line1', label: 'Headline (H1), first part', required: true },
        { type: 'string', name: 'line2', label: 'Headline (H1), second part', required: true },
        { type: 'string', name: 'divider', label: 'Divider text', description: 'METRO VANCOUVER when empty.' },
        { type: 'boolean', name: 'dividerInH1', label: 'Divider is part of the H1' },
        inlineText('intro', 'Intro', { required: true }),
        photoField('photo', 'Hero photo', { required: true }),
      ],
    },
    { type: 'object', name: 'sections', label: 'Sections (in page order)', list: true, templates: sections },
  ],
}

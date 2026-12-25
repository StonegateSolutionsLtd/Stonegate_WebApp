import type { Collection, Template, TinaField } from 'tinacms'
import { faqField, inlineText, photoField, validateHref } from './shared'

/**
 * One-off pages. Each page has its own file in content/pages/<name>.json and its own template (its own set of
 * fields), because every one of these pages has a different layout. The layouts live in components/pages/.
 * Pages are edited here but not created or deleted: each one has its own route in app/.
 * Prices, credentials (insurance, WorkSafeBC, the Google rating) and the Google reviews stay in code on purpose.
 */

/** Site paths of the one-off pages, for "open this page" in the editor */
const PAGE_PATHS: Record<string, string> = {
  home: '/',
  burnaby: '/burnaby-movers',
  about: '/about',
  pricing: '/pricing/moving',
  reviews: '/reviews',
}

const text = (name: string, label: string, required = true): TinaField => ({ type: 'string', name, label, required })
const area = (name: string, label: string, required = true): TinaField => ({ type: 'string', name, label, required, ui: { component: 'textarea' } })
const heading = (eyebrowLabel = 'Small label above the heading'): TinaField[] => [text('eyebrow', eyebrowLabel), text('heading', 'Heading')]
const seo: TinaField[] = [
  text('metaTitle', 'SEO title'),
  { ...area('metaDescription', 'Meta description') },
]
const photoList = (name: string, label: string, extra: TinaField[] = []): TinaField => ({
  type: 'object', name, label, list: true,
  ui: { itemProps: (item: { alt?: string; caption?: string }) => ({ label: item?.caption || item?.alt || 'Photo' }) },
  fields: [...(photoField('photo', 'Photo') as { fields: TinaField[] }).fields, ...extra],
})
const section = (name: string, label: string, fields: TinaField[]): TinaField => ({ type: 'object', name, label, required: true, fields })

const burnaby: Template = {
  name: 'burnaby',
  label: 'Burnaby movers page',
  fields: [
    ...seo,
    section('hero', 'Hero', [
      text('line1', 'Headline (H1), first part'),
      text('line2', 'Headline (H1), purple last part'),
      inlineText('intro', 'Intro', { required: true }),
      area('phoneLead', 'Short line shown on phones', false),
      photoField('photo', 'Hero photo', { required: true }),
    ]),
    section('local', '"Local moving company" section', [
      ...heading(),
      area('text', 'Text'),
      inlineText('links', 'Text with links to related pages', { required: true }),
    ]),
    section('services', 'Services', [
      ...heading(),
      {
        type: 'object', name: 'items', label: 'Service cards', list: true,
        ui: { itemProps: (item: { label?: string }) => ({ label: item?.label || 'Service' }) },
        fields: [
          text('label', 'Title'),
          { type: 'string', name: 'href', label: 'Links to (page path)', required: true, ui: { validate: validateHref } },
          area('desc', 'Text'),
          {
            type: 'string', name: 'icon', label: 'Icon', required: true,
            options: [
              { value: 'building', label: 'Building' }, { value: 'home', label: 'House' },
              { value: 'warehouse', label: 'Storage' }, { value: 'truck', label: 'Truck' },
            ],
          },
        ],
      },
    ]),
    section('why', 'Why choose us', [
      ...heading(),
      {
        type: 'object', name: 'items', label: 'Reasons', list: true,
        ui: { itemProps: (item: { title?: string }) => ({ label: item?.title || 'Reason' }) },
        fields: [text('title', 'Title'), area('desc', 'Text')],
      },
    ]),
    section('areas', 'Areas we serve', [
      ...heading(),
      area('intro', 'Text above the list'),
      { type: 'string', name: 'list', label: 'Neighbourhoods', list: true },
      inlineText('outro', 'Text under the list (with links)', { required: true }),
    ]),
    section('jobs', 'Photos of real moves', [
      ...heading(),
      { type: 'object', name: 'photos', label: 'Photos', list: true, fields: (photoField('photo', 'Photo') as { fields: TinaField[] }).fields },
    ]),
    text('faqEyebrow', 'Label above the FAQs'),
    faqField,
    section('cta', 'Closing call to action', [
      text('eyebrow', 'Small label'),
      text('heading', 'Heading'),
      text('highlight', 'Heading, highlighted last part'),
      area('text', 'Text'),
      text('button', 'Button text'),
    ]),
  ],
}

const about: Template = {
  name: 'about',
  label: 'About page',
  fields: [
    ...seo,
    section('hero', 'Hero', [
      text('eyebrow', 'Small label above the headline'),
      text('line1', 'Headline (H1), first part'),
      text('highlight', 'Headline (H1), highlighted part'),
      area('intro', 'Intro'),
      photoField('photo', 'Crew photo', { required: true }),
    ]),
    section('story', 'Our story', [
      text('eyebrow', 'Small label'),
      text('heading', 'Heading'),
      text('highlight', 'Heading, highlighted part'),
      { type: 'string', name: 'paragraphs', label: 'Paragraphs', list: true, ui: { component: 'textarea' } } as TinaField,
      photoField('photo', 'Photo', { required: true }),
    ]),
    section('values', 'How we work on every move', [
      ...heading(),
      {
        type: 'object', name: 'items', label: 'Cards', list: true,
        ui: { itemProps: (item: { title?: string }) => ({ label: item?.title || 'Card' }) },
        fields: [
          {
            type: 'string', name: 'icon', label: 'Icon', required: true,
            options: [{ value: 'clock', label: 'Clock' }, { value: 'package', label: 'Package' }, { value: 'receipt', label: 'Receipt' }],
          },
          text('title', 'Title'),
          area('text', 'Text'),
          photoField('photo', 'Photo', { required: true }),
        ],
      },
    ]),
    section('process', 'How a move works', [
      ...heading(),
      area('intro', 'Intro'),
      { type: 'string', name: 'included', label: 'Included in the hourly rate', list: true },
      {
        type: 'object', name: 'steps', label: 'Steps', list: true,
        ui: { itemProps: (item: { title?: string }) => ({ label: item?.title || 'Step' }) },
        fields: [text('title', 'Title'), area('text', 'Text')],
      },
    ]),
    section('gallery', 'The team in action', [...heading(), photoList('photos', 'Photos', [text('caption', 'Caption', false)])]),
    section('close', 'Closing call to action', [text('heading', 'Heading'), area('text', 'Text')]),
  ],
}

const pricing: Template = {
  name: 'pricing',
  label: 'Moving prices page',
  fields: [
    ...seo,
    { type: 'string', name: 'keywords', label: 'Target search phrases', list: true },
    area('intro', 'Intro under the headline'),
    section('estimate', '"What will my move cost" section', heading()),
    section('bill', '"How your bill works" section', heading()),
    section('includedSection', 'Included in the rate', [...heading(), { type: 'string', name: 'items', label: 'Included items', list: true }]),
    text('faqHeading', 'FAQ heading'),
    faqField,
    section('close', 'Closing call to action', [text('heading', 'Heading'), area('text', 'Text')]),
  ],
}

const reviews: Template = {
  name: 'reviews',
  label: 'Reviews page',
  fields: [
    ...seo,
    text('eyebrow', 'Small label above the headline'),
    text('line1', 'Headline (H1), first part'),
    text('highlight', 'Headline (H1), highlighted part'),
    area('intro', 'Intro'),
    section('ask', '"Leave a review" section', [text('heading', 'Heading'), area('text', 'Text')]),
  ],
}

const home: Template = {
  name: 'home',
  label: 'Homepage',
  fields: [
    ...seo,
    section('hero', 'Hero', [
      text('line1', 'Headline (H1), first part'),
      text('highlight', 'Headline (H1), purple last part'),
      area('intro', 'Intro under the headline'),
    ]),
    section('crew', '"We handle the heavy lifting" panel', [text('heading', 'Heading'), area('text', 'Text')]),
    section('services', 'Services', [text('heading', 'Heading'), area('text', 'Text')]),
    section('price', 'Prices', [
      text('headingLine1', 'Heading, first line'),
      text('headingLine2', 'Heading, second line'),
      area('text', 'Text (the rates themselves stay in code)'),
    ]),
    section('steps', 'How it works', [
      text('heading', 'Heading'),
      {
        type: 'object', name: 'items', label: 'Steps', list: true,
        ui: { itemProps: (item: { title?: string }) => ({ label: item?.title || 'Step' }) },
        fields: [text('title', 'Title'), area('text', 'Text')],
      },
    ]),
    section('areas', 'Service areas', [text('heading', 'Heading')]),
    section('close', 'Closing call to action', [
      text('heading', 'Heading'),
      text('highlight', 'Heading, highlighted last part'),
      area('text', 'Text'),
    ]),
  ],
}

export const pageCollection: Collection = {
  name: 'page',
  label: 'Pages',
  path: 'content/pages',
  format: 'json',
  ui: {
    allowedActions: { create: false, delete: false },
    router: ({ document }) => PAGE_PATHS[document._sys.filename],
  },
  templates: [home, burnaby, about, pricing, reviews],
}

import type { Collection, Template, TinaField } from 'tinacms'
import { faqField, inlineText, photoField, validateHref } from './shared'

/**
 * One-off pages. Each page has its own file in content/pages/<name>.json and its own template (its own set of
 * fields), because every one of these pages has a different layout. The layouts live in components/pages/.
 * Pages are edited here but not created or deleted: each one has its own route in app/.
 */

/** Site paths of the one-off pages, for "open this page" in the editor */
const PAGE_PATHS: Record<string, string> = {
  burnaby: '/burnaby-movers',
}

const text = (name: string, label: string, required = true): TinaField => ({ type: 'string', name, label, required })
const area = (name: string, label: string, required = true): TinaField => ({ type: 'string', name, label, required, ui: { component: 'textarea' } })
const heading = (eyebrowLabel = 'Small label above the heading'): TinaField[] => [text('eyebrow', eyebrowLabel), text('heading', 'Heading')]
const seo: TinaField[] = [
  text('metaTitle', 'SEO title'),
  { ...area('metaDescription', 'Meta description') },
]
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

export const pageCollection: Collection = {
  name: 'page',
  label: 'Pages',
  path: 'content/pages',
  format: 'json',
  ui: {
    allowedActions: { create: false, delete: false },
    router: ({ document }) => PAGE_PATHS[document._sys.filename],
  },
  templates: [burnaby],
}

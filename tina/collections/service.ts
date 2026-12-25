import type { Collection } from 'tinacms'
import { SERVICE_PATHS_FOR_CMS } from './paths'
import { CITY_OPTIONS } from './cities-options'
import { faqField, inlineText, photoField, pickList, SERVICE_OPTIONS } from './shared'

/**
 * The moving service pages (/moving, /residential-moving, ...). Every page uses the same template,
 * components/moving/ServicePage.tsx; this file only describes its content. Each page has its own route,
 * so service pages are edited here but not created or deleted (new pages use the Landing pages collection).
 */
export const serviceCollection: Collection = {
  name: 'service',
  label: 'Service pages',
  path: 'content/services',
  format: 'json',
  ui: {
    allowedActions: { create: false, delete: false },
    router: ({ document }) => SERVICE_PATHS_FOR_CMS[document._sys.filename],
  },
  fields: [
    { type: 'string', name: 'name', label: 'Service name (links and service lists)', required: true, isTitle: true },
    { type: 'string', name: 'metaTitle', label: 'SEO title', required: true },
    { type: 'string', name: 'metaDescription', label: 'Meta description', required: true, ui: { component: 'textarea' } },
    {
      type: 'object', name: 'heading', label: 'Hero headline (H1)', required: true, fields: [
        { type: 'string', name: 'line1', label: 'First line (white)', required: true },
        { type: 'string', name: 'line2', label: 'Second line (orange, under the divider)', required: true },
      ],
    },
    { type: 'string', name: 'divider', label: 'Divider text', description: 'Shown between the two lines. METRO VANCOUVER when empty.' },
    { type: 'boolean', name: 'dividerInH1', label: 'Divider is part of the H1', description: 'e.g. "House" + "Movers in" + "Vancouver"' },
    { type: 'string', name: 'areaServed', label: 'Areas served (structured data)', list: true, description: 'Metro Vancouver when empty.' },
    {
      type: 'string', name: 'quotePoints', label: 'Quote points', list: true,
      description: 'Only for services priced per move: shown instead of the hourly rates.',
    },
    photoField('heroPhoto', 'Hero photo', { required: true }),
    photoField('heroPhotoDesktop', 'Hero photo on desktop (optional)'),
    inlineText('intro', 'Intro', { required: true }),
    { type: 'string', name: 'cardText', label: 'Card text (where services are listed)', required: true, ui: { component: 'textarea' } },
    photoField('cardPhoto', 'Card photo', { required: true }),
    { type: 'string', name: 'includedHeading', label: '"What is included" heading', required: true },
    {
      type: 'object', name: 'included', label: 'What is included', list: true,
      ui: { itemProps: (item: { title?: string }) => ({ label: item?.title || 'Item' }) },
      fields: [
        { type: 'string', name: 'title', label: 'Title', required: true },
        inlineText('text', 'Text', { required: true }),
        { type: 'string', name: 'id', label: 'Anchor id (optional)', description: 'For #links to this item, e.g. apartment-moving' },
      ],
    },
    {
      type: 'object', name: 'steps', label: 'How the move goes (steps)', list: true,
      ui: { itemProps: (item: { verb?: string }) => ({ label: item?.verb || 'Step' }) },
      fields: [
        { type: 'string', name: 'verb', label: 'Step (one word, e.g. Wrap)', required: true },
        { type: 'string', name: 'text', label: 'Text', required: true, ui: { component: 'textarea' } },
        photoField('photo', 'Photo'),
        photoField('illustration', 'Or: round illustration on white'),
      ],
    },
    { type: 'string', name: 'priceNote', label: 'Note under the prices', required: true, ui: { component: 'textarea' } },
    { type: 'string', name: 'faqHeading', label: 'FAQ heading', required: true },
    faqField,
    photoField('listPhoto', 'Photo beside the service list', { required: true }),
    {
      type: 'object', name: 'related', label: 'Related pages section', required: true, fields: [
        { type: 'string', name: 'heading', label: 'Heading', required: true },
        inlineText('text', 'Text with inline links', { required: true }),
      ],
    },
    pickList('relatedServices', '"We can also help with" (3-4 services)', SERVICE_OPTIONS),
    pickList('cities', 'Most relevant cities (4-5)', CITY_OPTIONS),
    { type: 'number', name: 'order', label: 'Order in service lists', description: 'Lower numbers come first.' },
  ],
}

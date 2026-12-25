import type { Collection } from 'tinacms'
import { servicePath, slugify, validateTopLevelName } from './paths'
import { faqField, inlineText, photoField, refList, starterPhoto, todayIso, todo } from './shared'

/**
 * The moving service pages. Every page uses the same template, components/moving/ServicePage.tsx; this file only
 * describes its content. The 9 original services keep their addresses (/moving, /residential-moving, ...);
 * services created here are served at /<file-name>. Services are not deleted here: other pages link to them.
 */
const isoDate = (value?: string) => (value && !/^\d{4}-\d{2}-\d{2}$/.test(value) ? 'Use YYYY-MM-DD' : undefined)

export const serviceCollection: Collection = {
  name: 'service',
  label: 'Service pages',
  path: 'content/services',
  format: 'json',
  ui: {
    allowedActions: { create: true, delete: false },
    router: ({ document }) => servicePath(document._sys.filename),
    filename: {
      slugify: (values: { name?: string }) => slugify(values?.name),
      description: 'For a new service the file name is its URL: /<file-name>, e.g. piano-moving. Never rename an existing one.',
    },
  },
  defaultItem: () => ({
    metaTitle: todo('SEO title, about 60 characters'),
    metaDescription: todo('meta description, about 150 characters'),
    updated: todayIso(),
    heading: { line1: todo('first line, e.g. Piano'), line2: todo('second line, e.g. Vancouver') },
    divider: 'Movers in',
    dividerInH1: true,
    heroPhoto: starterPhoto(),
    intro: todo('intro: what this service is and where we do it'),
    cardText: todo('one line for the service cards'),
    cardPhoto: starterPhoto(),
    includedHeading: todo('heading of the "what is included" list'),
    included: [],
    steps: [],
    priceNote: '3-hour minimum. A one-time flat travel fee, explained before you book. Prices plus GST.',
    faqHeading: 'Before moving day',
    faqs: [],
    listPhoto: starterPhoto('/crew-walking-truck.jpg'),
    related: { heading: todo('heading of the related pages section'), text: todo('a few sentences linking related pages, e.g. [moving prices](/pricing/moving)') },
    relatedServices: [],
    cities: [],
    order: 1000,
  }),
  fields: [
    {
      type: 'string', name: 'name', label: 'Service name (links and service lists)', required: true, isTitle: true,
      description: 'Fill this in first: the other sections (H1, photos...) open only once it is set. For a new service it also makes the URL.',
      ui: { validate: validateTopLevelName },
    },
    {
      type: 'string', name: 'updated', label: 'Last substantive update (YYYY-MM-DD)',
      description: 'Used in the sitemap for services created here. Change it when the content changes in a way readers would notice.',
      ui: { validate: isoDate },
    },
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
    refList('relatedServices', '"We can also help with" (3-4 services)', 'service'),
    refList('cities', 'Most relevant cities (4-5)', 'city'),
    { type: 'number', name: 'order', label: 'Order in service lists', description: 'Lower numbers come first.' },
  ],
}

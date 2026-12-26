import type { Collection, TinaField } from 'tinacms'
import { altField, creditFields, faqField, inlineText, refList, todo, validateHref } from './shared'

/**
 * City pages (/locations/<city>). Every city uses one template, app/locations/[city]/page.tsx.
 * A city with "Own page" set (Burnaby) links to that page instead of using the template.
 */
export const cityCollection: Collection = {
  name: 'city',
  label: 'City pages',
  path: 'content/cities',
  format: 'json',
  ui: {
    router: ({ document }) => `/cms-preview/city/${document._sys.filename}`,
    filename: {
      slugify: (values: { name?: string }) => (values?.name ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      description: 'The file name is the URL: /locations/<file-name>. Ask the developer to add a new city to the site menus.',
    },
  },
  defaultItem: () => ({
    order: 1000,
    title: todo('SEO title'),
    description: todo('meta description'),
    keywords: [todo('main search phrase')],
    lead: todo('lead paragraph'),
    moving: todo('what moving in this city involves, with links'),
    localTip: { title: todo('local tip title'), text: todo('local tip text') },
  }),
  fields: [
    {
      type: 'string', name: 'name', label: 'City name', required: true, isTitle: true,
      description: 'Fill this in first: the other sections open only once it is set. It also makes the URL.',
    },
    { type: 'string', name: 'title', label: 'SEO title', required: true },
    { type: 'string', name: 'description', label: 'Meta description', required: true, ui: { component: 'textarea' } },
    { type: 'string', name: 'keywords', label: 'Target search phrases', list: true, required: true },
    {
      type: 'string', name: 'movingHref', label: 'Own page (optional)',
      description: 'Only for cities with a standalone page, e.g. /burnaby-movers. Leave empty to use the city template.',
      ui: { validate: validateHref },
    },
    {
      type: 'object', name: 'heading', label: 'Hero headline (optional)', description: 'Defaults to "<city> / Movers".', fields: [
        { type: 'string', name: 'line1', label: 'First line', description: 'Fill in both lines, or leave the headline empty.' },
        { type: 'string', name: 'line2', label: 'Second line' },
      ],
    },
    inlineText('lead', 'Lead paragraph', { description: 'Needed unless the city has its own page (Own page above). Links: [link text](/path).' }),
    { type: 'string', name: 'movingHeading', label: '"Moving in this city" heading', description: 'Different on every page.' },
    inlineText('moving', '"Moving in this city" text', { description: 'Needed unless the city has its own page (Own page above). Links: [link text](/path).' }),
    refList('services', 'Most relevant services (3-4)', 'service'),
    {
      type: 'object', name: 'localTip', label: 'Local tip', description: 'Needed unless the city has its own page.', fields: [
        { type: 'string', name: 'title', label: 'Title' },
        inlineText('text', 'Text'),
      ],
    },
    { type: 'string', name: 'neighbourhoods', label: 'Neighbourhoods', list: true },
    faqField,
    refList('nearby', 'Nearby cities', 'city'),
    {
      type: 'object', name: 'photo', label: 'Local photo of the city (not our crew)', fields: [
        { type: 'image', name: 'src', label: 'Image' },
        { ...altField, required: false } as TinaField,
        { type: 'string', name: 'pos', label: 'Focus point (CSS object-position)' },
        { type: 'number', name: 'brightness', label: 'Brightness boost' },
        { type: 'object', name: 'credit', label: 'Photo credit', fields: creditFields },
      ],
    },
    {
      type: 'object', name: 'trips', label: 'Truck drive times (sets the travel fee)', list: true,
      description: 'Typical weekday drive for a 9am start and 2pm finish, from Mapbox traffic predictions. Changing these changes the travel fee shown.',
      ui: { itemProps: (item: { area?: string }) => ({ label: item?.area || 'Area' }) },
      fields: [
        { type: 'string', name: 'area', label: 'Area', required: true },
        { type: 'number', name: 'out', label: 'Minutes out', required: true },
        { type: 'number', name: 'back', label: 'Minutes back', required: true },
        { type: 'number', name: 'km', label: 'Kilometres', required: true },
      ],
    },
    {
      type: 'object', name: 'access', label: 'Local things to know before moving day', list: true,
      ui: { itemProps: (item: { title?: string }) => ({ label: item?.title || 'Note' }) },
      fields: [
        { type: 'string', name: 'title', label: 'Title', required: true },
        inlineText('text', 'Text', { required: true }),
        {
          type: 'object', name: 'source', label: 'Official source', fields: [
            { type: 'string', name: 'label', label: 'Label' },
            { type: 'string', name: 'href', label: 'Link', ui: { validate: validateHref } },
          ],
        },
      ],
    },
    {
      type: 'string', name: 'ourMoves', label: 'Our moves here', ui: { component: 'textarea' },
      description: 'Only from our own job calendar. Leave empty when we have no real moves to point to.',
    },
    { type: 'number', name: 'order', label: 'Order in city lists', description: 'Lower numbers come first.' },
  ],
}

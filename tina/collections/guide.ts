import type { Collection, Template, TinaField } from 'tinacms'
import { altField, creditFields, faqField, inlineText, starterPhoto, todo, validateHref } from './shared'
import { PasteTextField } from '../fields/PasteTextField'

/**
 * Moving guides (/guides). One template for every article: a customer question as the H1, a direct answer,
 * takeaways, body blocks, FAQs, sources and 2-4 related pages. The page layout lives in
 * app/guides/[slug]/page.tsx and components/guides/GuideBody.tsx - this file only describes the content.
 */

const isoDate = (value?: string) => (value && !/^\d{4}-\d{2}-\d{2}$/.test(value) ? 'Use YYYY-MM-DD' : undefined)

const blockTemplates: Template[] = [
  {
    name: 'text',
    label: 'Text (paste a whole article, or part of it)',
    ui: {
      itemProps: (item: { body?: string }) => ({
        label: `Text: ${(item?.body ?? '').split('\n').find(l => l.trim())?.replace(/^#+\s*/, '').slice(0, 50) ?? ''}`,
      }),
    },
    fields: [
      {
        type: 'string',
        name: 'body',
        label: 'Text',
        description: 'Paste from Word, Google Docs or a web page: headings, lists, links and bold are kept. Or type: "## " starts a section heading, "### " a subheading, "- " a bullet, "1. " a numbered item; [link text](/path) makes a link, **text** bold. Leave a blank line between paragraphs. Add photos and callout boxes as their own sections around this one.',
        ui: { component: PasteTextField },
        // Tina's types expect its own field components; a custom React component is supported at runtime
      } as unknown as TinaField,
    ],
  },
  {
    name: 'h2',
    label: 'Heading (H2)',
    ui: { itemProps: (item: { text?: string }) => ({ label: `H2: ${item?.text ?? ''}` }) },
    fields: [
      { type: 'string', name: 'text', label: 'Heading', required: true },
      {
        type: 'string', name: 'id', label: 'Anchor id (optional)',
        description: 'For #links to this section, e.g. how-long-it-takes. Left empty, it is made from the heading.',
        ui: { validate: (v?: string) => (v && !/^[a-z0-9-]+$/.test(v) ? 'Lowercase letters, digits and dashes only' : undefined) },
      },
    ],
  },
  {
    name: 'h3',
    label: 'Subheading (H3)',
    ui: { itemProps: (item: { text?: string }) => ({ label: `H3: ${item?.text ?? ''}` }) },
    fields: [{ type: 'string', name: 'text', label: 'Subheading', required: true }],
  },
  {
    name: 'p',
    label: 'Paragraph',
    ui: { itemProps: (item: { text?: string }) => ({ label: (item?.text ?? 'Paragraph').slice(0, 70) }) },
    fields: [inlineText('text', 'Text', { required: true })],
  },
  {
    name: 'list',
    label: 'Bulleted / numbered list',
    fields: [
      { type: 'string', name: 'items', label: 'Items', list: true, required: true, description: 'Links: [link text](/path). Bold: **text**.' },
      { type: 'boolean', name: 'ordered', label: 'Numbered' },
    ],
  },
  {
    name: 'checklist',
    label: 'Checklist (things to do)',
    fields: [{ type: 'string', name: 'items', label: 'Items', list: true, required: true }],
  },
  {
    name: 'table',
    label: 'Table',
    fields: [
      { type: 'string', name: 'head', label: 'Column headings', list: true, required: true },
      {
        type: 'object', name: 'rows', label: 'Rows', list: true,
        ui: { itemProps: (item: { cells?: string[] }) => ({ label: item?.cells?.[0] || 'Row' }) },
        fields: [{ type: 'string', name: 'cells', label: 'Cells (same order as the headings)', list: true }],
      },
      { type: 'string', name: 'caption', label: 'Caption', ui: { component: 'textarea' } },
    ],
  },
  {
    name: 'moveLog',
    label: 'Move log table (from our job calendar)',
    ui: { itemProps: () => ({ label: 'Move log table (generated)' }) },
    fields: [
      {
        type: 'string', name: 'note', label: 'Note',
        description: 'This table is generated from the move log kept in code (lib/guides.ts) and cannot be edited here.',
        ui: { component: () => null },
      },
    ],
  },
  {
    name: 'callout',
    label: 'Callout box',
    fields: [
      {
        type: 'string', name: 'tone', label: 'Kind', required: true,
        options: [
          { value: 'crew', label: 'How Stonegate works (firsthand notes from our moves)' },
          { value: 'tip', label: 'Worth knowing (practical tip)' },
          { value: 'note', label: 'Note (caveat)' },
        ],
      },
      { type: 'string', name: 'title', label: 'Title', required: true },
      inlineText('text', 'Text', { required: true }),
    ],
  },
  {
    name: 'image',
    label: 'Image',
    fields: [
      { type: 'image', name: 'src', label: 'Image', required: true },
      altField,
      { type: 'string', name: 'caption', label: 'Caption', ui: { component: 'textarea' } },
      { type: 'object', name: 'credit', label: 'Photo credit (for photos we did not take)', fields: creditFields },
      { type: 'boolean', name: 'portrait', label: 'Portrait (tall) photo' },
    ],
  },
  {
    name: 'quote',
    label: 'Pull quote',
    fields: [{ type: 'string', name: 'text', label: 'One line from the article', required: true, ui: { component: 'textarea' } }],
  },
  {
    name: 'mascot',
    label: 'Mascot illustration',
    fields: [
      { type: 'image', name: 'src', label: 'Mascot image (transparent PNG)', required: true },
      altField,
      { type: 'number', name: 'width', label: 'Image width in pixels', required: true },
      { type: 'number', name: 'height', label: 'Image height in pixels', required: true },
    ],
  },
]

export const guideCollection: Collection = {
  name: 'guide',
  label: 'Guides (blog)',
  path: 'content/guides',
  format: 'json',
  ui: {
    router: ({ document }) => `/cms-preview/guide/${document._sys.filename}`,
    filename: {
      slugify: (values: { title?: string }) =>
        (values?.title ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      description: 'The file name is the URL: /guides/<file-name>. Do not rename a published guide.',
    },
  },
  defaultItem: () => {
    const today = new Date().toISOString().slice(0, 10)
    return {
      draft: true, published: today, updated: today, reviewed: today, order: 100,
      metaTitle: todo('SEO title, about 60 characters'),
      description: todo('meta description, about 150 characters'),
      short: todo('short label for cards'),
      keywords: [todo('main search phrase')],
      takeaways: [todo('one-line fact')],
      hero: starterPhoto(),
      body: [],
    }
  },
  fields: [
    {
      type: 'string', name: 'title', label: 'H1 (one customer question or topic)', required: true, isTitle: true,
      description: 'Fill this in first: the other sections open only once it is set. It also makes the URL.',
    },
    {
      type: 'string', name: 'metaTitle', label: 'SEO title', required: true,
      description: 'Used as is, no brand suffix. About 60 characters.',
      ui: { validate: (v?: string) => (v && v.length > 70 ? `${v.length} characters: keep it under about 60` : undefined) },
    },
    {
      type: 'string', name: 'description', label: 'Meta description', required: true,
      description: 'Shown in Google results, link previews and on the /guides cards. Also under the article title when the subtitle is empty.',
      ui: {
        component: 'textarea',
        validate: (v?: string) => (v && v.length > 170 ? `${v.length} characters: keep it under about 160` : undefined),
      },
    },
    {
      type: 'string', name: 'subtitle', label: 'Subtitle under the H1',
      description: 'The line readers see under the article title. Leave empty to show the meta description there instead.',
      ui: { component: 'textarea' },
    },
    { type: 'string', name: 'short', label: 'Short label (breadcrumbs)', required: true, description: 'A 2-5 word name for the page, used in the Home › Guides › … trail Google can show in results. Not shown on the page.' },
    {
      type: 'boolean', name: 'draft', label: 'Draft',
      description: 'Drafts are not listed, not in the sitemap and are noindex until the missing facts are filled in.',
    },
    {
      type: 'number', name: 'order', label: 'Position in the "More guides" list',
      description: 'Sets the order of the "More guides" links at the bottom of every guide: lower numbers come first. The /guides page itself always shows the most recently updated guide first.',
    },
    {
      type: 'string', name: 'keywords', label: 'Target search phrases', list: true, required: true,
      description: 'Main target first. Commercial "movers in <city>" phrases belong to the service and city pages, not guides.',
    },
    inlineText('answer', 'Direct answer (under the photo, optional)', {
      description: 'Shown in larger text under the hero photo, before the article. A short answer to the title\'s question; don\'t repeat the meta description. Links: [text](/page).',
    }),
    { type: 'string', name: 'takeaways', label: 'Key takeaways (3-5 one-line facts)', list: true, description: 'Shown under the direct answer, before the article.' },
    {
      type: 'object', name: 'hero', label: 'Hero photo', required: true, fields: [
        { type: 'image', name: 'src', label: 'Image', required: true },
        altField,
        { type: 'string', name: 'pos', label: 'Focus point (CSS object-position, e.g. center 40%)' },
        { type: 'object', name: 'credit', label: 'Photo credit', fields: creditFields },
      ],
    },
    { type: 'string', name: 'published', label: 'Published (YYYY-MM-DD)', required: true, ui: { validate: isoDate } },
    { type: 'string', name: 'updated', label: 'Updated (YYYY-MM-DD): only for substantive edits', required: true, ui: { validate: isoDate } },
    { type: 'string', name: 'reviewed', label: 'Facts last checked (YYYY-MM-DD)', required: true, ui: { validate: isoDate } },
    { type: 'object', name: 'body', label: 'Article body', list: true, templates: blockTemplates },
    faqField,
    {
      type: 'object', name: 'sources', label: 'Sources', list: true,
      ui: { itemProps: (item: { label?: string }) => ({ label: item?.label || 'Source' }) },
      fields: [
        { type: 'string', name: 'label', label: 'Label', required: true },
        { type: 'string', name: 'href', label: 'Link', required: true, ui: { validate: validateHref } },
      ],
    },
    {
      type: 'object', name: 'related', label: 'Related pages (2-4)', list: true,
      ui: { itemProps: (item: { label?: string }) => ({ label: item?.label || 'Related page' }) },
      fields: [
        { type: 'string', name: 'href', label: 'Page path', required: true, ui: { validate: validateHref } },
        { type: 'string', name: 'label', label: 'Link text', required: true },
        { type: 'string', name: 'text', label: 'One line on why it helps', required: true, ui: { component: 'textarea' } },
      ],
    },
  ],
}

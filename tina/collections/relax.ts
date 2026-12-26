import type { Collection, Template, TinaField } from 'tinacms'

/**
 * TinaCloud refuses to return a whole document when a field marked required is missing anywhere in it, and the
 * editor then cannot open that page at all. Tina only enforces "required" reliably for fields directly on the
 * page form, so fields inside list items (sections, FAQs, cards), block templates or optional groups are made
 * optional here, whatever the collection files say. scripts/check-content.mjs requires the important ones
 * before a production deploy instead.
 */
type AnyField = TinaField & { fields?: AnyField[]; templates?: (Template & { fields: AnyField[] })[]; list?: boolean; required?: boolean }

function relax(fields: AnyField[], keepRequired: boolean): AnyField[] {
  return fields.map(field => {
    const required = keepRequired ? field.required : false
    const out = { ...field, required } as AnyField
    if (field.type === 'object') {
      // Children keep "required" only inside a required, single (non-list) group that sits on the page itself
      const childrenKeep = keepRequired && !!field.required && !field.list
      if (field.fields) out.fields = relax(field.fields, childrenKeep)
      if (field.templates) out.templates = field.templates.map(t => ({ ...t, fields: relax(t.fields, false) }))
    }
    return out
  })
}

export function relaxNestedRequired(collection: Collection): Collection {
  const c = collection as Collection & { fields?: AnyField[]; templates?: (Template & { fields: AnyField[] })[] }
  if (c.fields) return { ...c, fields: relax(c.fields, true) } as Collection
  if (c.templates) return { ...c, templates: c.templates.map(t => ({ ...t, fields: relax(t.fields, true) })) } as Collection
  return collection
}

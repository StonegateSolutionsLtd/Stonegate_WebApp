// Mirrors SERVICE_PATHS in lib/moving-services.ts (the CMS bundle cannot import server code).
// The 9 original services keep their own addresses; services created in the CMS live at /<file-name>.
export const SERVICE_PATHS_FOR_CMS: Record<string, string> = {
  local: '/moving',
  residential: '/residential-moving',
  commercial: '/commercial-moving',
  office: '/office-moving',
  packing: '/packing-services',
  apartment: '/apartment-moving',
  'long-distance': '/long-distance-moving',
  senior: '/senior-moving',
  specialty: '/specialty-moving',
}

export const servicePath = (filename: string) => SERVICE_PATHS_FOR_CMS[filename] ?? `/${filename}`

/** Top-level paths that already belong to the site: a new service or landing page must not take one */
export const RESERVED_PATHS = new Set([
  'about', 'admin', 'agent', 'api', 'apartment-moving', 'blog', 'burnaby-movers', 'cms', 'commercial-moving',
  'font-preview', 'guides', 'junk-removal', 'locations', 'long-distance-moving', 'moving', 'office-moving', 'order',
  'packing-services', 'pricing', 'residential-moving', 'reviews', 'senior-moving', 'specialty-moving', 'uploads',
  ...Object.keys(SERVICE_PATHS_FOR_CMS),
])

export const slugify = (text?: string) => (text ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** Validation for a "title" field whose slug becomes a top-level URL */
export const validateTopLevelName = (value?: string) => {
  const slug = slugify(value)
  return RESERVED_PATHS.has(slug) ? `"/${slug}" is already a page on the site: choose another name` : undefined
}

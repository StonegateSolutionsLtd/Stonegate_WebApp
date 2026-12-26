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

export const slugify = (text?: string) => (text ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

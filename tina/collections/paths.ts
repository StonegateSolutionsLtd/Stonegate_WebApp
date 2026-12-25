// Mirrors SERVICE_PATHS in lib/moving-services.ts (the CMS bundle cannot import server code)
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

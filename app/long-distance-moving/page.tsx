import type { Metadata } from 'next'
import ServicePage from '@/components/moving/ServicePage'
import LivePreview from '@/components/cms/LivePreview'
import { getService } from '@/lib/moving-services'
import { SITE_URL } from '@/lib/seo/site'

// Content: content/services/long-distance.json
const SLUG = 'long-distance'

export function generateMetadata(): Metadata {
  const service = getService(SLUG)
  return {
    title: { absolute: service.metaTitle },
    description: service.metaDescription,
    alternates: { canonical: `${SITE_URL}${service.path}` },
  }
}

export default function Page() {
  return (
    <LivePreview kind="service" slug={SLUG}>
      <ServicePage service={getService(SLUG)} />
    </LivePreview>
  )
}

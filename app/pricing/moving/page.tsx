import type { Metadata } from 'next'
import PricingPage from '@/components/pages/PricingPage'
import LivePreview from '@/components/cms/LivePreview'
import { getPage } from '@/lib/pages'
import { SITE_URL } from '@/lib/seo/site'

// Content: content/pages/pricing.json

export function generateMetadata(): Metadata {
  const c = getPage('pricing')
  return {
    title: { absolute: c.metaTitle },
    description: c.metaDescription,
    keywords: c.keywords,
    alternates: { canonical: `${SITE_URL}/pricing/moving` },
  }
}

export default function Page() {
  return (
    <LivePreview kind="page" slug="pricing">
      <PricingPage content={getPage('pricing')} />
    </LivePreview>
  )
}

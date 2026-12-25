import type { Metadata } from 'next'
import BurnabyPage from '@/components/pages/BurnabyPage'
import LivePreview from '@/components/cms/LivePreview'
import { getPage } from '@/lib/pages'

// Content: content/pages/burnaby.json

export function generateMetadata(): Metadata {
  const c = getPage('burnaby')
  return {
    title: { absolute: c.metaTitle },
    description: c.metaDescription,
    alternates: { canonical: 'https://www.stonegatemoving.com/burnaby-movers' },
  }
}

export default function Page() {
  return (
    <LivePreview kind="page" slug="burnaby">
      <BurnabyPage content={getPage('burnaby')} />
    </LivePreview>
  )
}

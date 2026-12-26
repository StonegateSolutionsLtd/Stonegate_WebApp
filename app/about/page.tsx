import type { Metadata } from 'next'
import AboutPage from '@/components/pages/AboutPage'
import LivePreview from '@/components/cms/LivePreview'
import { getPage } from '@/lib/pages'

// Content: content/pages/about.json

export function generateMetadata(): Metadata {
  const c = getPage('about')
  return {
    title: { absolute: c.metaTitle },
    description: c.metaDescription,
    alternates: { canonical: 'https://www.stonegatemoving.com/about' },
  }
}

export default function Page() {
  return (
    <LivePreview kind="page" slug="about">
      <AboutPage content={getPage('about')} />
    </LivePreview>
  )
}

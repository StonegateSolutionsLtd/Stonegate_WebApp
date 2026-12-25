import type { Metadata } from 'next'
import Hero from '@/components/landing/Hero'
import LivePreview from '@/components/cms/LivePreview'
import { getPage } from '@/lib/pages'

// Content: content/pages/home.json

export function generateMetadata(): Metadata {
  const c = getPage('home')
  return {
    title: { absolute: c.metaTitle },
    description: c.metaDescription,
    alternates: {
      canonical: 'https://www.stonegatemoving.com',
    },
  }
}

// The MovingCompany structured data is rendered on every page by the root layout
export default function HomePage() {
  return (
    <LivePreview kind="page" slug="home">
      <Hero content={getPage('home')} />
    </LivePreview>
  )
}

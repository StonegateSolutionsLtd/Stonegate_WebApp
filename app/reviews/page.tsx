import type { Metadata } from 'next'
import ReviewsPage from '@/components/pages/ReviewsPage'
import LivePreview from '@/components/cms/LivePreview'
import { getPage } from '@/lib/pages'

// Content: content/pages/reviews.json

export function generateMetadata(): Metadata {
  const c = getPage('reviews')
  return {
    title: { absolute: c.metaTitle },
    description: c.metaDescription,
    alternates: { canonical: 'https://www.stonegatemoving.com/reviews' },
  }
}

export default function Page() {
  return (
    <LivePreview kind="page" slug="reviews">
      <ReviewsPage content={getPage('reviews')} />
    </LivePreview>
  )
}

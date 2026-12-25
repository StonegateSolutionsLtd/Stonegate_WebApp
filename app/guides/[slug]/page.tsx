import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import GuidePage from '@/components/guides/GuidePage'
import LivePreview from '@/components/cms/LivePreview'
import { getGuides, getGuide, guidePath } from '@/lib/guides'
import { SITE_URL } from '@/lib/seo/site'

export const dynamicParams = false

export function generateStaticParams() {
  return getGuides().map(g => ({ slug: g.slug }))
}

export async function generateMetadata({ params }: PageProps<'/guides/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const guide = getGuide(slug)
  if (!guide) return {}
  const url = `${SITE_URL}${guidePath(guide)}`
  return {
    title: { absolute: guide.metaTitle },
    description: guide.description,
    keywords: guide.keywords,
    alternates: { canonical: url },
    // Drafts are reachable for review but stay out of search until their facts are filled in
    ...(guide.draft ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      type: 'article',
      url,
      title: guide.title,
      description: guide.description,
      publishedTime: guide.published,
      modifiedTime: guide.updated,
      images: [{ url: guide.hero.src, alt: guide.hero.alt }],
    },
  }
}

export default async function Page({ params }: PageProps<'/guides/[slug]'>) {
  const { slug } = await params
  const guide = getGuide(slug)
  if (!guide) notFound()
  return (
    <LivePreview kind="guide" slug={slug}>
      <GuidePage guide={guide} />
    </LivePreview>
  )
}

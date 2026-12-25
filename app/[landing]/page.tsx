import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import LandingPage from '@/components/pages/LandingPage'
import LivePreview from '@/components/cms/LivePreview'
import { getLandingPages, getLandingPage } from '@/lib/landing'
import { SITE_URL } from '@/lib/seo/site'

// Landing pages made in the CMS: content/landing/<slug>.json. Every other top-level path is its own route, which wins.
export const dynamicParams = false

export function generateStaticParams() {
  return getLandingPages().map(p => ({ landing: p.slug }))
}

export async function generateMetadata({ params }: PageProps<'/[landing]'>): Promise<Metadata> {
  const { landing } = await params
  const page = getLandingPage(landing)
  if (!page) return {}
  return {
    title: { absolute: page.metaTitle },
    description: page.metaDescription,
    keywords: page.keywords,
    alternates: { canonical: `${SITE_URL}/${page.slug}` },
    ...(page.draft ? { robots: { index: false, follow: true } } : {}),
  }
}

export default async function Page({ params }: PageProps<'/[landing]'>) {
  const { landing } = await params
  const page = getLandingPage(landing)
  if (!page) notFound()
  return (
    <LivePreview kind="landing" slug={page.slug}>
      <LandingPage page={page} />
    </LivePreview>
  )
}

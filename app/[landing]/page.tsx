import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import LandingPage from '@/components/pages/LandingPage'
import ServicePage from '@/components/moving/ServicePage'
import LivePreview from '@/components/cms/LivePreview'
import { getLandingPages, getLandingPage } from '@/lib/landing'
import { getServices, findService, isCustomService } from '@/lib/moving-services'
import { SITE_URL } from '@/lib/seo/site'

/**
 * Top-level pages made in the CMS, at /<name>:
 *  - services created in the CMS (content/services/<name>.json), on the service page template
 *  - landing pages (content/landing/<name>.json)
 * Every other top-level path is its own route, which wins. The content check refuses a name used by both.
 */
export const dynamicParams = false

const customService = (slug: string) => (isCustomService(slug) ? findService(slug) : undefined)

export function generateStaticParams() {
  return [
    ...getServices().filter(s => isCustomService(s.slug)).map(s => ({ landing: s.slug })),
    ...getLandingPages().map(p => ({ landing: p.slug })),
  ]
}

export async function generateMetadata({ params }: PageProps<'/[landing]'>): Promise<Metadata> {
  const { landing } = await params
  const service = customService(landing)
  if (service) {
    return {
      title: { absolute: service.metaTitle },
      description: service.metaDescription,
      alternates: { canonical: `${SITE_URL}${service.path}` },
    }
  }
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
  const service = customService(landing)
  if (service) {
    return (
      <LivePreview kind="service" slug={service.slug}>
        <ServicePage service={service} />
      </LivePreview>
    )
  }
  const page = getLandingPage(landing)
  if (!page) notFound()
  return (
    <LivePreview kind="landing" slug={page.slug}>
      <LandingPage page={page} />
    </LivePreview>
  )
}

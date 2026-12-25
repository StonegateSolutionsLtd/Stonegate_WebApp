import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import CityPage from '@/components/moving/CityPage'
import LivePreview from '@/components/cms/LivePreview'
import { templateCities, getCity } from '@/lib/seo/cities'
import { SITE_URL } from '@/lib/seo/site'

export const dynamicParams = false

export function generateStaticParams() {
  return templateCities().map(c => ({ city: c.slug }))
}

export async function generateMetadata({ params }: PageProps<'/locations/[city]'>): Promise<Metadata> {
  const { city: slug } = await params
  const city = getCity(slug)
  if (!city || city.movingHref) return {}
  const url = `${SITE_URL}/locations/${slug}`
  return {
    title: { absolute: `${city.title} | Stonegate` },
    description: city.description,
    keywords: city.keywords,
    alternates: { canonical: url },
    openGraph: { type: 'website', url, title: city.title, description: city.description, images: [{ url: '/stonegate-mascot.png', alt: `Stonegate movers in ${city.name}` }] },
  }
}

export default async function Page({ params }: PageProps<'/locations/[city]'>) {
  const { city: slug } = await params
  const city = getCity(slug)
  if (!city || city.movingHref) notFound()
  return (
    <LivePreview kind="city" slug={slug}>
      <CityPage city={city} />
    </LivePreview>
  )
}

import { getCities, cityHref } from '@/lib/seo/cities'
import NavbarClient, { type NavCity } from './NavbarClient'

/** Server wrapper: reads the city list from the content files and hands it to the interactive menu */
export default function Navbar({ minimalMobile = false }: { minimalMobile?: boolean } = {}) {
  const cities: NavCity[] = getCities().map(c => ({ slug: c.slug, label: c.name, href: cityHref(c) }))
  return <NavbarClient cities={cities} minimalMobile={minimalMobile} />
}

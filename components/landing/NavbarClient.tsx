'use client'

import { useState, useRef, useMemo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { X, Phone, Menu, ChevronDown, ChevronRight, Home } from 'lucide-react'
import { PhoneNumber, usePhoneNumber } from '@/components/PhoneNumber'
import { MOVE_BOOK_HREF } from '@/lib/seo/links'

interface NavLink {
  label: string
  href: string
}

interface NavGroup {
  label: string
  href: string
  links: NavLink[]
}

const servicesGroup: NavGroup = {
  label: 'Services',
  href: '/moving',
  links: [
    { label: 'Local Moving', href: '/moving' },
    { label: 'House Moving', href: '/residential-moving' },
    { label: 'Apartment & Condo Moving', href: '/apartment-moving' },
    { label: 'Commercial Moving & Corporate Relocation', href: '/commercial-moving' },
    { label: 'Office Moving', href: '/office-moving' },
    { label: 'Long-Distance Moving', href: '/long-distance-moving' },
    { label: 'Senior Moving', href: '/senior-moving' },
    { label: 'Specialty Moving', href: '/specialty-moving' },
    { label: 'Packing Services', href: '/packing-services' },
  ],
}

/** A city in the menus; the list comes from the content files through the server Navbar */
export interface NavCity extends NavLink {
  slug: string
}

const locationsGroup = (cities: NavCity[]): NavGroup => ({
  label: 'Locations',
  href: '/locations',
  links: [
    { label: 'All Areas We Serve', href: '/locations' },
    ...cities.map(({ label, href }) => ({ label, href })),
  ],
})

const aboutGroup: NavGroup = {
  label: 'About',
  href: '/about',
  links: [
    { label: 'About Us', href: '/about' },
    { label: 'Customer Reviews', href: '/reviews' },
  ],
}

interface MegaColumn {
  title: string
  links: NavLink[]
}

/** Desktop mega menus: the same links, grouped into titled columns */
type Mega = Record<string, { kicker: string; columns: MegaColumn[]; footer?: NavLink }>

const buildMega = (cities: NavCity[]): Mega => {
  const cityLinks = (slugs: string[]) => slugs
    .map(slug => cities.find(c => c.slug === slug))
    .filter((c): c is NavCity => c !== undefined)
    .map(({ label, href }) => ({ label, href }))
  return {
  Services: {
    kicker: 'Services',
    columns: [
      { title: 'Home moving', links: [
        { label: 'Local Moving', href: '/moving' },
        { label: 'House Moving', href: '/residential-moving' },
        { label: 'Apartment & Condo Moving', href: '/apartment-moving' },
        { label: 'Senior Moving', href: '/senior-moving' },
      ] },
      { title: 'Business moving', links: [
        { label: 'Commercial Moving & Corporate Relocation', href: '/commercial-moving' },
        { label: 'Office Moving', href: '/office-moving' },
      ] },
      { title: 'More services', links: [
        { label: 'Long-Distance Moving', href: '/long-distance-moving' },
        { label: 'Specialty Moving', href: '/specialty-moving' },
        { label: 'Packing Services', href: '/packing-services' },
      ] },
    ],
    footer: { label: 'See moving prices', href: '/pricing/moving' },
  },
  Locations: {
    kicker: 'Locations',
    columns: [
      { title: 'Vancouver & North Shore', links: cityLinks(['vancouver', 'north-vancouver', 'west-vancouver', 'lions-bay']) },
      { title: 'Burnaby & Tri-Cities', links: cityLinks(['burnaby', 'new-westminster', 'coquitlam', 'port-coquitlam', 'port-moody', 'anmore', 'belcarra']) },
      { title: 'South of the Fraser', links: cityLinks(['richmond', 'surrey', 'delta', 'white-rock', 'langley']) },
      { title: 'Ridge Meadows', links: cityLinks(['maple-ridge', 'pitt-meadows']) },
    ],
    footer: { label: 'All areas we serve', href: '/locations' },
  },
  }
}

const PRICING_HREF = '/pricing/moving'

/** Brand bar: purple header with white logo, links and icons; orange for the main call to action */
const BAR = '#431858'
const ORANGE = '#D4B37F'

function DesktopDropdown({ group, megaMenus }: { group: NavGroup; megaMenus: Mega }) {
  const [open, setOpen] = useState(false)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const mega = megaMenus[group.label]

  function openNow() {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    setOpen(true)
  }
  function closeSoon() {
    closeTimer.current = setTimeout(() => setOpen(false), 120)
  }

  return (
    // A mega menu is positioned against the header (full width), so its wrapper is not `relative`
    <div className={mega ? '' : 'relative'} onMouseEnter={openNow} onMouseLeave={closeSoon} onFocus={openNow} onBlur={closeSoon}>
      <Link
        href={group.href}
        aria-expanded={open}
        className="relative flex items-center gap-1 whitespace-nowrap text-base font-extrabold transition-opacity hover:opacity-90 h-[68px]"
        style={{ color: '#FFFFFF' }}
      >
        {group.label}
        <ChevronDown size={14} style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }} />
        {/* Underline marks the open menu */}
        <span aria-hidden className="absolute left-0 right-0 bottom-[18px] h-[3px] rounded-full transition-opacity" style={{ backgroundColor: '#FFFFFF', opacity: open ? 1 : 0 }} />
      </Link>
      {open && mega && (
        <div className="absolute left-0 right-0 top-full" style={{ backgroundColor: '#FFFFFF', borderBottom: '1px solid #EBE2D6', boxShadow: '0 18px 30px -18px rgba(42,16,35,0.25)' }}>
          <div className="max-w-6xl 3xl:max-w-7xl mx-auto px-8 pt-8 pb-9">
            <p className="text-[14px] font-extrabold uppercase tracking-[0.08em] mb-4" style={{ color: BAR }}>{mega.kicker}</p>
            <div className="grid gap-0" style={{ gridTemplateColumns: `repeat(${mega.columns.length}, minmax(0, 1fr))` }}>
              {mega.columns.map((col, i) => (
                <div key={col.title} className={i ? 'pl-8' : 'pr-8'} style={i ? { borderLeft: '1px solid #EBE2D6' } : undefined}>
                  <p className="text-[19px] font-extrabold mb-3" style={{ color: '#2A1023' }}>{col.title}</p>
                  <ul className="flex flex-col">
                    {col.links.map(link => (
                      <li key={link.href}>
                        <Link href={link.href} className="block py-1.5 text-[15px] font-semibold transition-colors hover:text-[#431858]" style={{ color: '#3A3448' }}>
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            {mega.footer && (
              <Link href={mega.footer.href} className="inline-flex items-center gap-1.5 mt-6 text-[15px] font-extrabold" style={{ color: BAR }}>
                {mega.footer.label} <ChevronRight size={16} aria-hidden />
              </Link>
            )}
          </div>
        </div>
      )}
      {open && !mega && (
        <div className="absolute top-full left-0" style={{ minWidth: '240px' }}>
          <div className="rounded-2xl overflow-hidden py-2 mt-1" style={{ backgroundColor: '#FFFFFF', border: '1px solid #EBE2D6', boxShadow: '0 12px 32px rgba(42,16,35,0.12)' }}>
            {group.links.map(link => (
              <Link key={link.href} href={link.href} className="block px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-[#F7EFDD]" style={{ color: '#2A1023' }}>
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function MobileGroup({ group, onNavigate }: { group: NavGroup; onNavigate: () => void }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ borderBottom: '1px solid #EBE2D6' }}>
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between py-4 text-base font-bold text-left cursor-pointer"
        style={{ color: '#2A1023', background: 'none', border: 'none' }}
      >
        {group.label}
        <ChevronRight size={18} style={{ transform: open ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s', color: '#958690' }} />
      </button>
      {open && (
        <div className="flex flex-col pb-3 pl-3">
          {group.links.map(link => (
            <Link
              key={link.href}
              href={link.href}
              onClick={onNavigate}
              className="py-2.5 text-sm font-semibold"
              style={{ color: '#655560' }}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export default function NavbarClient({ cities, minimalMobile = false }: { cities: NavCity[]; minimalMobile?: boolean }) {
  const groups = useMemo(() => [servicesGroup, locationsGroup(cities)], [cities])
  const megaMenus = useMemo(() => buildMega(cities), [cities])
  const phone = usePhoneNumber()
  const pathname = usePathname()
  const isHome = pathname === '/'
  const [menuOpen, setMenuOpen] = useState(false)

  function closeMenu() { setMenuOpen(false) }

  return (
    <>
      <header className="relative z-40" style={{ backgroundColor: BAR }}>
        <div className="flex h-[68px] w-full items-center justify-between gap-4 px-5 sm:px-8 lg:px-16 3xl:max-w-[2200px] 3xl:mx-auto">

          <Link href="/" className="flex shrink-0 items-center gap-3">
            <Image src="/logo.png" alt="" width={42} height={42} className="h-10 w-10 object-cover brightness-0 invert" />
            <span className="hidden min-[1400px]:inline whitespace-nowrap font-extrabold text-xl tracking-tight" style={{ color: '#FFFFFF' }}>
              Stonegate Moving Solutions
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-5 xl:gap-7">
            {groups.map(group => <DesktopDropdown key={group.label} group={group} megaMenus={megaMenus} />)}
            <Link href={PRICING_HREF} className="whitespace-nowrap text-base font-extrabold transition-opacity hover:opacity-70" style={{ color: '#FFFFFF' }}>
              Pricing
            </Link>
            <Link href="/guides" className="whitespace-nowrap text-base font-extrabold transition-opacity hover:opacity-70" style={{ color: '#FFFFFF' }}>
              Guides
            </Link>
            <DesktopDropdown group={aboutGroup} megaMenus={megaMenus} />
            {/* The phone number as a solid deep-purple pill */}
            <a
              href={phone.tel}
              className="flex items-center gap-2.5 rounded-full pl-4 pr-5 py-1.5 whitespace-nowrap transition-colors hover:bg-[#2A0F55]"
              style={{ backgroundColor: '#270D36', color: '#FFFFFF', fontVariantNumeric: 'lining-nums tabular-nums' }}
            >
              <Phone size={15} fill="currentColor" aria-hidden />
              {/* The opening hours live with the number they apply to */}
              <span className="flex flex-col leading-tight">
                <span className="text-[15px] font-extrabold"><PhoneNumber /></span>
                <span className="text-[11px] font-semibold" style={{ color: 'rgba(255,255,255,0.75)' }}>7 days a week · 6AM-10PM</span>
              </span>
            </a>
            {/* Get Quote */}
            <div className="relative">
              <Link
                href={MOVE_BOOK_HREF}
                className="block whitespace-nowrap sg-btn text-sm font-extrabold px-6 py-3"
                style={{ backgroundColor: ORANGE, color: BAR }}
              >
                Get Quote
              </Link>
            </div>
          </nav>

          <div className="flex lg:hidden items-center gap-2 min-[375px]:gap-3">
            {minimalMobile ? (
              <a
                href={phone.tel}
                aria-label="Call Stonegate now"
                className="flex items-center justify-center gap-2 rounded-[14px] h-[44px] px-4 whitespace-nowrap text-[14px] font-extrabold"
                style={{ backgroundColor: '#FFFFFF', color: BAR }}
              >
                <Phone size={17} fill="currentColor" aria-hidden /> Call Now
              </a>
            ) : (<>
            <a
              href={phone.tel}
              aria-label="Call Stonegate now"
              className="flex items-center justify-center gap-2 rounded-[14px] shrink-0 h-[44px] px-4 whitespace-nowrap text-[14px] font-extrabold transition-transform hover:scale-105"
              style={{ backgroundColor: '#FFFFFF', color: BAR }}
            >
              <Phone size={17} fill="currentColor" aria-hidden /> Call Now
            </a>
            </>)}

            <button
              onClick={() => setMenuOpen(o => !o)}
              className="flex cursor-pointer p-1 -mr-1"
              style={{ background: 'none', border: 'none' }}
              aria-label="Toggle menu"
            >
              {menuOpen
                ? <X size={26} style={{ color: '#FFFFFF' }} />
                : <Menu size={26} strokeWidth={2.5} style={{ color: '#FFFFFF' }} />
              }
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="lg:hidden max-h-[calc(100vh-68px)] overflow-y-auto" style={{ borderTop: '1px solid #EBE2D6', backgroundColor: '#FFFFFF' }}>
            <div className="px-5 py-2 flex flex-col">
              {!isHome && (
                <Link href="/" onClick={closeMenu} className="flex items-center gap-2 py-4 text-base font-bold" style={{ color: '#2A1023', borderBottom: '1px solid #EBE2D6' }}>
                  <Home size={17} /> Home
                </Link>
              )}
              {groups.map(group => (
                <MobileGroup key={group.label} group={group} onNavigate={closeMenu} />
              ))}
              <Link href={PRICING_HREF} onClick={closeMenu} className="py-4 text-base font-bold" style={{ color: '#2A1023', borderBottom: '1px solid #EBE2D6' }}>
                Pricing
              </Link>
              <Link href="/guides" onClick={closeMenu} className="py-4 text-base font-bold" style={{ color: '#2A1023', borderBottom: '1px solid #EBE2D6' }}>
                Guides
              </Link>
              <MobileGroup group={aboutGroup} onNavigate={closeMenu} />
              <Link
                href={MOVE_BOOK_HREF}
                onClick={closeMenu}
                className="my-4 sg-btn text-sm font-bold text-center px-6 py-3 hover:opacity-90"
                style={{ backgroundColor: '#431858', color: '#FFFFFF' }}
              >
                Get Quote
              </Link>
              <div className="flex flex-col gap-2 pb-6" style={{ borderTop: '1px solid #EBE2D6', paddingTop: '16px' }}>
                <a href={phone.tel} className="flex items-center gap-2 text-sm font-semibold" style={{ color: '#655560' }}>
                  <Phone size={14} style={{ color: '#431858' }} /> <PhoneNumber />
                </a>
              </div>
            </div>
          </div>
        )}
      </header>

    </>
  )
}

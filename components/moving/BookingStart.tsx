'use client'

import { useState, type FormEvent } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { ORDER_START_KEY, type OrderStart } from '@/lib/types'
import { PhoneLink, PhoneNumber } from '@/components/PhoneNumber'
import { formLocationFor, trackEvent } from '@/lib/analytics'
import AddressAutocomplete from '@/components/AddressAutocomplete'

const inputClass =
  'w-full min-w-0 bg-transparent min-h-[48px] sm:min-h-[54px] text-[16px] sm:text-[17px] font-semibold border-0 outline-none placeholder:font-medium placeholder:text-[13.5px] min-[375px]:placeholder:text-[14.5px] min-[400px]:placeholder:text-[15.5px] sm:placeholder:text-[17px] placeholder:text-[#9A8590]'

/**
 * One pickup field (city or postal code) plus Next, in a white card on the hero photo. The answers carry over into
 * /order through session storage rather than the URL, so home addresses stay out of links and logs.
 * Phones get one field and no call button here: the header already has Call.
 */
/** `center` for a centred card (the homepage); `titleClassName` sets the headline's typeface */
/** `hideTitle` keeps the heading for screen readers only (where the form explains itself, e.g. the homepage card) */

/** `desktopRow`: from md (768px) up the title sits over the call link on the left, with the field beside them (service pages) */
export default function BookingStart({ id, center = false, desktopRow = false, titleClassName = '', hideTitle = false, phoneClassName = '' }: { id?: string; center?: boolean; desktopRow?: boolean; titleClassName?: string; hideTitle?: boolean; phoneClassName?: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const [pickup, setPickup] = useState('')

  function start(e: FormEvent) {
    e.preventDefault()
    const answers: OrderStart = { pickupAddress: pickup.trim() || undefined }
    try { sessionStorage.setItem(ORDER_START_KEY, JSON.stringify(answers)) } catch {}
    trackEvent('quote_start', { form_location: formLocationFor(pathname) })
    router.push('/order')
  }

  return (
    <div id={id} className={`w-full max-w-[560px] ${center ? 'mx-auto text-center' : ''} ${desktopRow ? 'sm:max-w-none md:grid md:grid-cols-[auto_1fr] md:gap-x-7 md:items-center' : ''}`}>
      <form onSubmit={start} aria-label="Get your free estimate" className={desktopRow ? "md:contents" : undefined}>
        <p className={hideTitle ? 'sr-only' : `mb-2.5 sm:mb-3 text-[17px] sm:text-[19px] ${desktopRow ? 'md:mb-0 md:whitespace-nowrap md:col-start-1 md:row-start-1 md:self-end' : ''} leading-tight font-bold [text-shadow:0_1px_3px_rgba(0,0,0,0.3)] ${titleClassName}`} style={{ color: '#FFFFFF' }}>
          Get a Free Moving Quote
        </p>
        {/* One white pill, like a search bar: type the pickup, the orange Next sits inside it */}
        <div className={`flex items-center gap-1.5 sm:gap-2 rounded-[22px] bg-white pl-3.5 sm:pl-6 pr-1.5 py-1.5 ${desktopRow ? 'md:py-1 md:col-start-2 md:row-start-1 md:row-span-2' : ''} text-left transition-shadow shadow-[0_14px_34px_-14px_rgba(61,20,43,0.6)] lg:shadow-none focus-within:shadow-[0_0_0_3px_#3D142B]`}>
          <label className="flex-1 min-w-0">
            <span className="sr-only">Pickup city or postal code</span>
            <AddressAutocomplete value={pickup} onValueChange={setPickup} placeholder="Pickup city or postal code" autoComplete="postal-code" className={`${inputClass} ${desktopRow ? 'md:!min-h-[46px]' : ''}`} style={{ color: '#3D142B' }} />
          </label>
          <button
            type="submit"
            className={`sg-gold shrink-0 flex items-center justify-center gap-1.5 sg-btn min-h-[44px] sm:min-h-[50px] ${desktopRow ? 'md:min-h-[44px]' : ''} px-3.5 sm:px-6 text-[15px] sm:text-[16px] font-extrabold whitespace-nowrap hover:bg-[#2B0D1F]`}
            style={{ backgroundColor: '#C5A477', color: '#241E23' }}
          >
            Next <ArrowRight size={17} aria-hidden />
          </button>
        </div>
      </form>
      <p className={`mt-2 text-[15px] ${desktopRow ? 'md:mt-1 md:whitespace-nowrap md:col-start-1 md:row-start-2 md:self-start' : ''} font-semibold [text-shadow:0_1px_3px_rgba(0,0,0,0.35)] ${phoneClassName}`} style={{ color: 'rgba(255,255,255,0.82)' }}>
        or call{' '}
        <PhoneLink className="font-extrabold underline underline-offset-4 decoration-2 decoration-[#C5A477] hover:decoration-white" style={{ color: '#FFFFFF', fontVariantNumeric: 'lining-nums tabular-nums' }}>
          <PhoneNumber />
        </PhoneLink>
      </p>
    </div>
  )
}

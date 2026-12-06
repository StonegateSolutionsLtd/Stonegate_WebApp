/**
 * The mascot under the quote card: the mover pushing a sofa on a hand truck. A still image, no animation:
 * he is simply there in his place from the moment the page loads.
 */
/** `className` replaces the default layout of the scene box (size, alignment), e.g. to place it over the desktop photo */
export default function MascotCouch({ className }: { className?: string }) {
  return (
    <div className={`flex items-end overflow-hidden ${className ?? 'relative justify-center h-[100px] sm:h-[114px] lg:h-[126px]'}`}>
      <div className="relative">
        <div className="relative w-[116px] sm:w-[131px] lg:w-[158px] aspect-[1305/977]" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element -- a small decorative cut-out */}
          <img src="/moving/mascot-sofa.webp" alt="" width={600} height={449} decoding="async" className="absolute inset-0 w-full h-full" />
        </div>
      </div>
    </div>
  )
}

import Link from 'next/link'

export default function PageCanvas({
  children,
  backHref = '/',
  backLabel = '← Back',
}: {
  children: React.ReactNode
  backHref?: string
  backLabel?: string
}) {
  return (
    <div className="min-h-screen pt-4 sm:pt-8 flex flex-col" style={{ backgroundColor: '#3D142B' }}>
      {/* Cream canvas */}
      <div
        className="relative z-10 flex-1 rounded-t-2xl flex flex-col items-center justify-start px-6 pt-24 pb-12 overflow-hidden"
        style={{ backgroundColor: '#FFFFFF' }}
      >
        {/* Dot grid */}
        <div
          className="absolute inset-0 rounded-[4px] pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, #DDCBB4 1px, transparent 1px)',
            backgroundSize: '28px 28px',
            opacity: 0.35,
          }}
        />

{/* Back link */}
        <Link
          href={backHref}
          className="absolute top-5 left-6 text-sm font-semibold opacity-50 hover:opacity-100 transition-opacity z-20"
          style={{ color: '#6A5562' }}
        >
          {backLabel}
        </Link>

        {/* Page content */}
        <div className="relative z-10 w-full">
          {children}
        </div>
      </div>
    </div>
  )
}



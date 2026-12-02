import type { Metadata } from 'next'
import NoAdminTracking from '@/components/NoAdminTracking'

export const metadata: Metadata = {
  title: 'Admin · Stonegate Moving Solutions',
  robots: { index: false, follow: false },
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // NoAdminTracking keeps admin visits out of GA4 and Ads
  return <><NoAdminTracking />{children}</>
}

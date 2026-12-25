import { redirect } from 'next/navigation'
import { addDays, localDate } from '@/lib/reminders'

export const dynamic = 'force-dynamic'

/** Dispatch opens on tomorrow: crews are usually set up the day before */
export default function DispatchIndex() {
  redirect(`/admin/dispatch/${addDays(localDate(new Date()), 1)}`)
}

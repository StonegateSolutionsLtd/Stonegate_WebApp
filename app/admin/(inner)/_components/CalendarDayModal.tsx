'use client'
import Link from 'next/link'
import type { CalendarJob } from '@/lib/types'
import { SIZE_SHORT, TYPE_STYLE, formatTime } from './calendarJobDisplay'

interface Props {
  date: string | null
  jobs: CalendarJob[]
  onClose: () => void
  onSelectJob: (job: CalendarJob) => void
}

function formatDateLabel(date: string): string {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-CA', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  })
}

export default function CalendarDayModal({ date, jobs, onClose, onSelectJob }: Props) {
  if (!date) return null

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '24px 16px', overflowY: 'auto' }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div style={{ background: 'white', borderRadius: '16px', width: '100%', maxWidth: '480px', overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
        <div style={{ background: '#431858', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: 'white', fontWeight: 700, fontSize: '15px' }}>{formatDateLabel(date)}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {jobs.length > 0 && (
            <Link href={`/admin/dispatch/${date}`} style={{ background: 'white', color: '#431858', borderRadius: '8px', padding: '6px 12px', fontSize: '13px', fontWeight: 700, textDecoration: 'none' }}>Dispatch this day</Link>
          )}
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.7)', fontSize: '20px', cursor: 'pointer', lineHeight: 1 }}>×</button>
          </span>
        </div>

        <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '70vh', overflowY: 'auto' }}>
          {jobs.length === 0 && (
            <p style={{ color: '#958690', fontSize: '14px', textAlign: 'center', padding: '24px 0' }}>No jobs scheduled for this day.</p>
          )}
          {jobs.map(job => {
            const style = TYPE_STYLE[job.job_type]
            const sizeLabel = job.size ? SIZE_SHORT[job.size] : ''
            const subLine = job.is_subcontract
              ? `🏢 ${job.company_name || 'Subcontract'}`
              : (job.pickup_address || job.customer_name || '')
            return (
              <div
                key={job.id}
                onClick={() => onSelectJob(job)}
                style={{
                  border: '1.5px solid #F7EFDD',
                  borderLeft: job.is_subcontract ? '4px solid #0F766E' : `4px solid ${style.color}`,
                  borderRadius: '10px', padding: '10px 14px', cursor: 'pointer', background: '#F7EFDD',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontWeight: 700, fontSize: '14px', color: style.color }}>{style.icon} {formatTime(job.event_time)}</span>
                  <span style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                    {job.amount_paid != null && <span style={{ fontSize: '12px', fontWeight: 700, color: '#431858', background: '#EDE0C6', padding: '2px 8px', borderRadius: '6px' }}>${Number(job.amount_paid).toLocaleString('en-CA', { maximumFractionDigits: 2 })} paid</span>}
                    {sizeLabel && <span style={{ fontSize: '12px', fontWeight: 600, color: '#655560', background: 'white', padding: '2px 8px', borderRadius: '6px' }}>{sizeLabel}</span>}
                  </span>
                </div>
                {subLine && (
                  <div style={{ fontSize: '13px', color: job.is_subcontract ? '#0F766E' : '#655560', marginTop: '2px', fontWeight: job.is_subcontract ? 600 : 400 }}>
                    {subLine}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

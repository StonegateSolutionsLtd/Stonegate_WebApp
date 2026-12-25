'use client'
import { useState } from 'react'
import type { TruckTime } from '@/lib/dispatch'

/** What /api/admin/calendar/[jobId]/dispatch returns */
export interface DispatchInfo {
  crewText: string
  truck: TruckTime | null
  startTime: string | null
  issues: string[]
  movers: {
    name: string
    isLead: boolean
    hasEmail: boolean
    assignedEmailSentAt: string | null
    reminderEmailSentAt: string | null
  }[]
}

const when = (iso: string) =>
  new Date(iso).toLocaleString('en-US', { timeZone: 'America/Vancouver', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

function CopyBlock({ title, text }: { title: string; text: string }) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }
  return (
    <div style={{ marginTop: '10px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
        <span style={{ fontSize: '12px', fontWeight: 600, color: '#655560' }}>{title}</span>
        <span style={{ display: 'flex', gap: '6px' }}>
          <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer"
            style={{ padding: '5px 12px', border: '1.5px solid #25D366', borderRadius: '8px', background: 'white', color: '#128C7E', fontSize: '12px', fontWeight: 600, textDecoration: 'none' }}
          >WhatsApp</a>
          <button type="button" onClick={copy}
            style={{ padding: '5px 12px', border: '1.5px solid #431858', borderRadius: '8px', background: copied ? '#431858' : 'white', color: copied ? 'white' : '#431858', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
          >{copied ? 'Copied' : 'Copy'}</button>
        </span>
      </div>
      <pre style={{ margin: 0, padding: '10px 12px', background: '#FBF7F0', border: '1px solid #EBE2D6', borderRadius: '8px', fontSize: '12.5px', lineHeight: 1.5, whiteSpace: 'pre-wrap', fontFamily: 'inherit', color: '#2A1023' }}>{text}</pre>
    </div>
  )
}

/** The job's WhatsApp messages as it is on screen, ready to copy, and where each mover's emails stand */
export default function CrewMessage({ info, error, saved }: { info: DispatchInfo | null; error: string; saved: boolean }) {
  return (
    <div style={{ marginBottom: '16px', padding: '12px', border: '1.5px solid #EBE2D6', borderRadius: '10px' }}>
      <div style={{ fontSize: '13px', fontWeight: 700, color: '#2A1023' }}>Crew Message</div>
      <p style={{ fontSize: '11.5px', color: '#958690', margin: '3px 0 0' }}>
        Updates as you edit the job. {saved ? 'Movers are emailed when you save.' : 'Movers are emailed when you add the job.'}
      </p>

      {error && <p style={{ color: '#ef4444', fontSize: '12.5px', margin: '8px 0 0' }}>{error}</p>}
      {!info && !error && <p style={{ fontSize: '12.5px', color: '#958690', margin: '8px 0 0' }}>Loading…</p>}

      {info && (
        <>
          {info.issues.length > 0 && (
            <p style={{ margin: '8px 0 0', padding: '8px 10px', background: '#FDF2F2', color: '#991B1B', borderRadius: '8px', fontSize: '12.5px' }}>
              Missing: {info.issues.join('. ')}.
            </p>
          )}
          <CopyBlock title="For the crew group" text={info.crewText} />

          {info.movers.length > 0 && (
            <div style={{ marginTop: '12px', fontSize: '12px', color: '#655560' }}>
              <div style={{ fontWeight: 600, marginBottom: '4px' }}>Emails</div>
              {info.movers.map(m => (
                <div key={m.name} style={{ padding: '3px 0' }}>
                  <strong style={{ color: '#2A1023' }}>{m.name}{m.isLead ? ' (lead)' : ''}</strong>:{' '}
                  {!m.hasEmail
                    ? 'no email on file'
                    : [
                        m.assignedEmailSentAt ? `assigned ${when(m.assignedEmailSentAt)}` : 'emailed when you save',
                        m.reminderEmailSentAt ? `reminder ${when(m.reminderEmailSentAt)}` : null,
                      ].filter(Boolean).join(', ')}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

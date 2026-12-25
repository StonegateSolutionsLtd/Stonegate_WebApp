'use client'

import { useEffect, useRef, useState, useTransition, type ReactNode } from 'react'
import { useTina } from 'tinacms/dist/react'
import { CMS_QUERIES, type CmsCollection } from '@/lib/cms/queries'
import { renderPreview } from '@/lib/cms/preview'

/** Loaded only inside the CMS editor (see LivePreview.tsx) */

const NO_DATA = {}
const DEBOUNCE_MS = 250

export default function LivePreviewEditor({ kind, slug, children }: { kind: CmsCollection; slug: string; children: ReactNode }) {
  // Registers this page's document with the editor: its form opens in the side panel, and every change
  // to the form comes back here as `data`
  const { data } = useTina({ query: CMS_QUERIES[kind], variables: { relativePath: `${slug}.json` }, data: NO_DATA })

  const [preview, setPreview] = useState<ReactNode>(null)
  const [, startTransition] = useTransition()
  const latest = useRef(0)

  const doc = (data as Record<string, unknown> | undefined)?.[kind]

  useEffect(() => {
    if (!doc) return // nothing from the editor yet: keep showing the saved page
    const run = ++latest.current
    const timer = setTimeout(() => {
      renderPreview(kind, slug, doc)
        .then(node => {
          if (run !== latest.current || node == null) return
          startTransition(() => setPreview(node))
        })
        .catch(err => console.warn('CMS live preview could not render this change:', err))
    }, DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [doc, kind, slug])

  return preview ?? children
}

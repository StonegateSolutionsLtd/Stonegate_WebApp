'use client'

import { lazy, Suspense, useSyncExternalStore, type ReactNode } from 'react'
import type { CmsCollection } from '@/lib/cms/queries'

/**
 * Wraps a page whose content can be edited in the CMS. For visitors it renders the static page untouched.
 * Inside the editor (the page shown in an iframe at /cms) it loads the live preview, which opens this page's
 * form in the editor's side panel and re-renders the page as the fields change, before anything is saved.
 * The editor code is only downloaded inside the editor.
 */
const LivePreviewEditor = lazy(() => import('./LivePreviewEditor'))

function inCmsEditor() {
  try {
    return window.parent !== window && window.parent.location.pathname.startsWith('/cms')
  } catch {
    return false // a page framed by another site: not our editor
  }
}

const noSubscribe = () => () => {}

export default function LivePreview({ kind, slug, children }: { kind: CmsCollection; slug: string; children: ReactNode }) {
  const editing = useSyncExternalStore(noSubscribe, inCmsEditor, () => false)
  if (!editing) return children
  return (
    <Suspense fallback={children}>
      <LivePreviewEditor kind={kind} slug={slug}>{children}</LivePreviewEditor>
    </Suspense>
  )
}

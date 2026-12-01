'use client'

import { useEffect } from 'react'
import { restoreSession, useEditorStore } from '@/lib/store'

// Brings back the user's last session (product, colour, logo, model...)
// once the page has loaded. Renders nothing.
export function SessionRestore() {
  useEffect(() => {
    restoreSession()
  }, [])

  // Tell browsers and screen readers which language the page is in
  const lang = useEditorStore((s) => s.lang)
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  return null
}

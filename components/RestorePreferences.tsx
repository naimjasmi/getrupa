'use client'

import { useEffect } from 'react'
import { restorePreferences, useEditorStore } from '@/lib/store'

// Brings back the remembered language once the page has loaded (the
// design itself always starts fresh). Renders nothing.
export function RestorePreferences() {
  useEffect(() => {
    restorePreferences()
  }, [])

  // Tell browsers and screen readers which language the page is in
  const lang = useEditorStore((s) => s.lang)
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  return null
}

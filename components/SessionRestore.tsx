'use client'

import { useEffect } from 'react'
import { restoreSession } from '@/lib/store'

// Brings back the user's last session (product, colour, logo, model...)
// once the page has loaded. Renders nothing.
export function SessionRestore() {
  useEffect(() => {
    restoreSession()
  }, [])
  return null
}

'use client'

import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'
import { useEditorStore } from '@/lib/store'

// A quiet "Start over" that asks first, right where it was clicked, so a
// stray tap can't wipe someone's work
export function StartOver() {
  const startOver = useEditorStore((s) => s.startOver)
  const [asking, setAsking] = useState(false)
  const t = useT()

  if (!asking) {
    return (
      <Button
        variant="ghost"
        size="sm"
        className="self-start text-neutral-500 hover:text-neutral-900"
        onClick={() => setAsking(true)}
      >
        <RotateCcw aria-hidden />
        {t.startOver}
      </Button>
    )
  }

  return (
    <div role="alertdialog" aria-label={t.startOver} className="flex flex-col gap-2 rounded-lg border p-3">
      <p className="text-sm text-neutral-700">{t.startOverConfirm}</p>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" autoFocus onClick={() => setAsking(false)}>
          {t.cancel}
        </Button>
        <Button
          size="sm"
          variant="destructive"
          onClick={() => {
            startOver()
            setAsking(false)
          }}
        >
          {t.clear}
        </Button>
      </div>
    </div>
  )
}

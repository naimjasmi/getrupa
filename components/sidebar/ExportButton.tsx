'use client'

import { useState } from 'react'
import { Download } from 'lucide-react'
import { exportPng } from '@/lib/export'
import { useEditorStore } from '@/lib/store'
import { cn } from '@/lib/utils'

export function ExportButton() {
  const productId = useEditorStore((s) => s.productId)
  const variantId = useEditorStore((s) => s.variantId)
  const background = useEditorStore((s) => s.background)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleClick() {
    setSaving(true)
    setError(null)
    try {
      const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')
      await exportPng({
        fileName: `rupa-${productId === 'custom' ? 'my-model' : `${productId}-${variantId}`}-${stamp}.png`,
        background,
        watermark: true,
      })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the image. Try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        onClick={handleClick}
        disabled={saving}
        className={cn(
          'inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand/90',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-60',
        )}
      >
        <Download className="size-4" aria-hidden />
        {saving ? 'Saving…' : 'Download PNG'}
      </button>
      <p className="text-xs text-neutral-500">2048 × 2048 px, with a small Rupa mark.</p>
      {error && <p className="text-xs text-red-700">{error}</p>}
    </div>
  )
}

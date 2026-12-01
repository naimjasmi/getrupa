'use client'

import { useState } from 'react'
import { Download, Images } from 'lucide-react'
import { useActiveProduct } from '@/lib/active-product'
import { exportAngles, exportPng } from '@/lib/export'
import { useEditorStore } from '@/lib/store'
import { ANGLE_SET, EXPORT_RATIOS, presetAngles, VIEW_PRESETS, type ExportRatio } from '@/lib/views'
import { cn } from '@/lib/utils'

// Photo size picker, plus buttons to download this view or four angles
export function ExportButton() {
  const productId = useEditorStore((s) => s.productId)
  const variantId = useEditorStore((s) => s.variantId)
  const background = useEditorStore((s) => s.background)
  const ratio = useEditorStore((s) => s.exportRatio)
  const setRatio = useEditorStore((s) => s.setExportRatio)
  const product = useActiveProduct()
  const [saving, setSaving] = useState<'one' | 'angles' | null>(null)
  const [error, setError] = useState<string | null>(null)

  const { width, height } = EXPORT_RATIOS[ratio]
  const baseName = `rupa-${productId === 'custom' ? 'my-model' : `${productId}-${variantId}`}`
  const stamp = () => new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')

  async function run(kind: 'one' | 'angles') {
    setSaving(kind)
    setError(null)
    try {
      const options = { background, watermark: true, width, height }
      if (kind === 'one') {
        await exportPng({ ...options, fileName: `${baseName}-${stamp()}.png` })
      } else {
        const time = stamp()
        await exportAngles(
          options,
          ANGLE_SET.map((preset) => ({
            angle: presetAngles(preset, product?.camera ?? [0, 0.5, 3]),
            fileName: `${baseName}-${preset}-${time}.png`,
          })),
        )
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the image. Try again.')
    } finally {
      setSaving(null)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div role="group" aria-label="Photo size" className="grid grid-cols-3 gap-1 rounded-lg bg-neutral-100 p-1">
        {(Object.keys(EXPORT_RATIOS) as ExportRatio[]).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === ratio}
            onClick={() => setRatio(id)}
            className={cn(
              'flex flex-col items-center rounded-md py-1 text-xs text-neutral-600 transition-colors hover:text-neutral-900',
              id === ratio && 'bg-white text-neutral-900 shadow-sm',
            )}
          >
            <span className="font-semibold tabular-nums">{EXPORT_RATIOS[id].label}</span>
            <span className="text-[11px]">{EXPORT_RATIOS[id].hint}</span>
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => run('one')}
          disabled={saving !== null}
          className={cn(
            'inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand/90',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-60',
          )}
        >
          <Download className="size-4" aria-hidden />
          {saving === 'one' ? 'Saving…' : 'Download PNG'}
        </button>
        <button
          type="button"
          onClick={() => run('angles')}
          disabled={saving !== null}
          title={`Saves ${ANGLE_SET.map((p) => VIEW_PRESETS[p].name).join(', ')}`}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-60"
        >
          <Images className="size-4" aria-hidden />
          {saving === 'angles' ? 'Saving…' : '4 angles'}
        </button>
      </div>
      <p className="text-xs text-neutral-500">
        {width} × {height} px, with a small Rupa mark.
      </p>
      {error && <p className="text-xs text-red-700">{error}</p>}
    </div>
  )
}

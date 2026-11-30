'use client'

import { cn } from '@/lib/utils'
import { useEditorStore } from '@/lib/store'

// Common product colours sellers actually stock.
const SWATCHES = [
  { name: 'Off-white', hex: '#e8e4dc' },
  { name: 'Black', hex: '#1f1f1f' },
  { name: 'Sand', hex: '#d6c3a5' },
  { name: 'Sage', hex: '#9caf88' },
  { name: 'Dusty pink', hex: '#d9a7a0' },
  { name: 'Navy', hex: '#2c3e5c' },
  { name: 'Red', hex: '#b83a3a' },
]

export function ColorPicker() {
  const productColor = useEditorStore((s) => s.productColor)
  const setProductColor = useEditorStore((s) => s.setProductColor)
  const isCustom = !SWATCHES.some((s) => s.hex === productColor)

  return (
    <div className="flex flex-wrap gap-2">
      {SWATCHES.map((swatch) => (
        <button
          key={swatch.hex}
          type="button"
          title={swatch.name}
          aria-label={swatch.name}
          aria-pressed={swatch.hex === productColor}
          onClick={() => setProductColor(swatch.hex)}
          className={cn(
            'size-8 rounded-full border border-black/15 outline-offset-2',
            swatch.hex === productColor && 'outline-2 outline-neutral-900',
          )}
          style={{ backgroundColor: swatch.hex }}
        />
      ))}

      {/* Any other colour, using the browser's built-in colour picker */}
      <label
        title="Custom colour"
        className={cn(
          'relative size-8 cursor-pointer overflow-hidden rounded-full border border-black/15 outline-offset-2',
          isCustom && 'outline-2 outline-neutral-900',
        )}
        style={{
          background: isCustom
            ? productColor
            : 'conic-gradient(#e33, #ec3, #3c5, #3ae, #93e, #e33)',
        }}
      >
        <span className="sr-only">Custom colour</span>
        <input
          type="color"
          value={productColor}
          onChange={(e) => setProductColor(e.target.value)}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </label>
    </div>
  )
}

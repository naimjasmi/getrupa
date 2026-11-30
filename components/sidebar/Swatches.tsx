'use client'

import { cn } from '@/lib/utils'

export type Swatch = {
  id: string
  name: string
  background: string // any CSS background: a colour or a gradient
}

type Props = {
  swatches: Swatch[]
  selectedId: string | null
  onSelect: (id: string) => void
  // Adds a rainbow circle that opens the browser's colour picker
  custom?: { color: string; onChange: (color: string) => void }
}

// A row of round swatches, used for product colour and background
export function Swatches({ swatches, selectedId, onSelect, custom }: Props) {
  const isCustom = custom && !swatches.some((s) => s.id === selectedId)

  return (
    <div className="flex flex-wrap gap-2">
      {swatches.map((swatch) => (
        <button
          key={swatch.id}
          type="button"
          title={swatch.name}
          aria-label={swatch.name}
          aria-pressed={swatch.id === selectedId}
          onClick={() => onSelect(swatch.id)}
          className={cn(
            'size-8 rounded-full border border-black/15 outline-offset-2',
            swatch.id === selectedId && 'outline-2 outline-neutral-900',
          )}
          style={{ background: swatch.background }}
        />
      ))}

      {custom && (
        <label
          title="Custom colour"
          className={cn(
            'relative size-8 cursor-pointer overflow-hidden rounded-full border border-black/15 outline-offset-2',
            isCustom && 'outline-2 outline-neutral-900',
          )}
          style={{
            background: isCustom
              ? custom.color
              : 'conic-gradient(#e33, #ec3, #3c5, #3ae, #93e, #e33)',
          }}
        >
          <span className="sr-only">Custom colour</span>
          <input
            type="color"
            value={custom.color}
            onChange={(e) => custom.onChange(e.target.value)}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </label>
      )}
    </div>
  )
}

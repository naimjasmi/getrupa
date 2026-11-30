'use client'

import { Button } from '@/components/ui/button'
import {
  gradientBackgrounds,
  gradientCss,
  solidBackgrounds,
  type Background,
} from '@/lib/scene-options'
import { useEditorStore } from '@/lib/store'
import { Swatches } from './Swatches'

const SOLID_SWATCHES = solidBackgrounds.map((b) => ({
  id: b.color,
  name: b.name,
  background: b.color,
}))

const GRADIENT_SWATCHES = gradientBackgrounds.map((g) => ({
  id: g.name,
  name: g.name,
  background: gradientCss(g.from, g.to),
}))

const TYPES: { type: Background['type']; label: string }[] = [
  { type: 'solid', label: 'Solid' },
  { type: 'gradient', label: 'Gradient' },
  { type: 'transparent', label: 'None' },
]

// What each type starts as when you switch to it
const FIRST: Record<Background['type'], Background> = {
  solid: { type: 'solid', color: solidBackgrounds[0].color },
  gradient: { type: 'gradient', ...gradientBackgrounds[0] },
  transparent: { type: 'transparent' },
}

export function BackgroundPicker() {
  const background = useEditorStore((s) => s.background)
  const setBackground = useEditorStore((s) => s.setBackground)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-1">
        {TYPES.map(({ type, label }) => (
          <Button
            key={type}
            size="sm"
            variant={background.type === type ? 'default' : 'outline'}
            aria-pressed={background.type === type}
            onClick={() => background.type !== type && setBackground(FIRST[type])}
          >
            {label}
          </Button>
        ))}
      </div>

      {background.type === 'solid' && (
        <Swatches
          swatches={SOLID_SWATCHES}
          selectedId={background.color}
          onSelect={(color) => setBackground({ type: 'solid', color })}
          custom={{
            color: background.color,
            onChange: (color) => setBackground({ type: 'solid', color }),
          }}
        />
      )}

      {background.type === 'gradient' && (
        <Swatches
          swatches={GRADIENT_SWATCHES}
          selectedId={gradientBackgrounds.find((g) => g.from === background.from)?.name ?? null}
          onSelect={(name) => {
            const g = gradientBackgrounds.find((g) => g.name === name)
            setBackground({ type: 'gradient', from: g.from, to: g.to })
          }}
        />
      )}

      {background.type === 'transparent' && (
        <p className="text-xs text-neutral-500">
          The PNG has no background, so you can place the product on any photo or design.
        </p>
      )}
    </div>
  )
}

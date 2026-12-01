'use client'

import { useRef } from 'react'
import { ImageUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  gradientBackgrounds,
  gradientCss,
  solidBackgrounds,
  type Background,
} from '@/lib/scene-options'
import { useT } from '@/lib/i18n'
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

const TYPES: Background['type'][] = ['solid', 'gradient', 'photo', 'transparent']

const ACCEPTED = ['image/png', 'image/jpeg', 'image/webp']

// What each type starts as when you switch to it (Photo asks for a file)
const FIRST: Record<Exclude<Background['type'], 'photo'>, Background> = {
  solid: { type: 'solid', color: solidBackgrounds[0].color },
  gradient: { type: 'gradient', ...gradientBackgrounds[0] },
  transparent: { type: 'transparent' },
}

export function BackgroundPicker() {
  const background = useEditorStore((s) => s.background)
  const setBackground = useEditorStore((s) => s.setBackground)
  const setBackgroundPhoto = useEditorStore((s) => s.setBackgroundPhoto)
  const photoInput = useRef<HTMLInputElement>(null)
  const t = useT()

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-1">
        {TYPES.map((type) => (
          <Button
            key={type}
            size="sm"
            variant={background.type === type ? 'default' : 'outline'}
            aria-pressed={background.type === type}
            onClick={() => {
              if (background.type === type) return
              if (type === 'photo') photoInput.current?.click()
              else setBackground(FIRST[type])
            }}
          >
            {t.backgroundTypes[type]}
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

      <input
        ref={photoInput}
        id="background-photo-input"
        type="file"
        accept={ACCEPTED.join(',')}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (file && ACCEPTED.includes(file.type)) setBackgroundPhoto(file)
        }}
      />

      {background.type === 'photo' && (
        <div className="flex items-center gap-3">
          {background.url && (
            // eslint-disable-next-line @next/next/no-img-element -- local blob preview
            <img src={background.url} alt={t.yourBackgroundPhoto} className="h-12 w-16 rounded-md border object-cover" />
          )}
          <Button size="sm" variant="outline" onClick={() => photoInput.current?.click()}>
            <ImageUp aria-hidden />
            {t.changePhoto}
          </Button>
        </div>
      )}

      {background.type === 'photo' && (
        <p className="text-xs text-neutral-500">
          {t.photoHint}
        </p>
      )}

      {background.type === 'transparent' && (
        <p className="text-xs text-neutral-500">
          {t.transparentHint}
        </p>
      )}
    </div>
  )
}

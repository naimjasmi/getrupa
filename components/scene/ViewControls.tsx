'use client'

import { RotateCcw, RotateCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useEditorStore } from '@/lib/store'
import { VIEW_PRESETS, type ViewPreset } from '@/lib/views'
import { cn } from '@/lib/utils'

// Over the 3D view: camera angle presets, plus buttons to turn the product
export function ViewControls() {
  const turnProduct = useEditorStore((s) => s.turnProduct)
  const setView = useEditorStore((s) => s.setView)
  const current = useEditorStore((s) => s.viewRequest.preset)

  return (
    <div className="absolute inset-x-0 bottom-3 flex justify-center px-3">
      <div className="flex items-center gap-0.5 rounded-xl border border-black/10 bg-white/85 p-1 backdrop-blur">
        <Button variant="ghost" size="icon-sm" aria-label="Turn left" onClick={() => turnProduct(-45)}>
          <RotateCcw />
        </Button>
        {(Object.keys(VIEW_PRESETS) as ViewPreset[]).map((preset) => (
          <Button
            key={preset}
            variant="ghost"
            size="sm"
            aria-label={`${VIEW_PRESETS[preset].name === '¾' ? 'Three-quarter' : VIEW_PRESETS[preset].name} view`}
            className={cn(current === preset && 'bg-black/5')}
            onClick={() => setView(preset)}
          >
            {VIEW_PRESETS[preset].name}
          </Button>
        ))}
        <Button variant="ghost" size="icon-sm" aria-label="Turn right" onClick={() => turnProduct(45)}>
          <RotateCw />
        </Button>
      </div>
    </div>
  )
}

'use client'

import { RotateCcw, RotateCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useEditorStore } from '@/lib/store'

// Buttons over the 3D view for turning the product without dragging
export function ViewControls() {
  const turnProduct = useEditorStore((s) => s.turnProduct)
  const resetView = useEditorStore((s) => s.resetView)

  return (
    <div className="absolute inset-x-0 bottom-3 flex justify-center">
      <div className="flex items-center gap-1 rounded-xl border border-black/10 bg-white/85 p-1 backdrop-blur">
        <Button variant="ghost" size="icon" aria-label="Turn left" onClick={() => turnProduct(-45)}>
          <RotateCcw />
        </Button>
        <Button variant="ghost" size="sm" onClick={resetView}>
          Front view
        </Button>
        <Button variant="ghost" size="icon" aria-label="Turn right" onClick={() => turnProduct(45)}>
          <RotateCw />
        </Button>
      </div>
    </div>
  )
}

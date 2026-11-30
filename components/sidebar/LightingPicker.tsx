'use client'

import { Button } from '@/components/ui/button'
import { lightingPresets, type LightingId } from '@/lib/scene-options'
import { useEditorStore } from '@/lib/store'

export function LightingPicker() {
  const lighting = useEditorStore((s) => s.lighting)
  const setLighting = useEditorStore((s) => s.setLighting)

  return (
    <div className="flex flex-wrap gap-1">
      {(Object.keys(lightingPresets) as LightingId[]).map((id) => (
        <Button
          key={id}
          size="sm"
          variant={lighting === id ? 'default' : 'outline'}
          aria-pressed={lighting === id}
          onClick={() => setLighting(id)}
        >
          {lightingPresets[id].name}
        </Button>
      ))}
    </div>
  )
}

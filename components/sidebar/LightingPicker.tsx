'use client'

import { Button } from '@/components/ui/button'
import { lightingPresets, type LightingId } from '@/lib/scene-options'
import { useT } from '@/lib/i18n'
import { useEditorStore } from '@/lib/store'

export function LightingPicker() {
  const lighting = useEditorStore((s) => s.lighting)
  const setLighting = useEditorStore((s) => s.setLighting)
  const t = useT()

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
          {t.lighting[id]}
        </Button>
      ))}
    </div>
  )
}

'use client'

import { useEditorStore } from '@/lib/store'
import { EXPORT_RATIOS } from '@/lib/views'

// Shows what the downloaded photo will include: a frame in the chosen shape,
// full height of the view, with the area outside it softly dimmed
export function FrameGuide() {
  const ratio = useEditorStore((s) => s.exportRatio)
  const { width, height } = EXPORT_RATIOS[ratio]

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 flex justify-center overflow-hidden">
      <div
        className="h-full outline outline-1 outline-black/15"
        style={{ aspectRatio: `${width} / ${height}`, boxShadow: '0 0 0 100vmax rgb(255 255 255 / 0.4)' }}
      />
    </div>
  )
}

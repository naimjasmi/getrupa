'use client'

import dynamic from 'next/dynamic'
import { ColorPicker } from '@/components/sidebar/ColorPicker'

// Three.js only runs in the browser, and it's large, so load it after the
// page text has appeared.
const HeroScene = dynamic(() => import('./HeroScene'), { ssr: false })

export function HeroDemo() {
  return (
    <div className="flex flex-col items-center gap-4">
      {/* On touch screens, let vertical swipes scroll the page; only sideways
          swipes turn the product. `!` beats the inline touch-action the 3D
          controls set. */}
      <div className="aspect-square w-full max-w-[520px] cursor-grab active:cursor-grabbing [&_*]:touch-pan-y!">
        <HeroScene />
      </div>
      <div className="flex flex-col items-center gap-2">
        <ColorPicker />
        <p className="text-sm text-ink/70">Drag to turn it. Tap a colour to change it.</p>
      </div>
    </div>
  )
}

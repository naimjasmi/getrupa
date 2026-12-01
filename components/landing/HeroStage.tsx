'use client'

import dynamic from 'next/dynamic'

// Three.js only runs in the browser, and it's large, so load it after the
// page text has appeared.
const HeroScene = dynamic(() => import('./HeroScene'), { ssr: false })

// Giant RUPA type with the 3D product standing in front of it
export function HeroStage() {
  return (
    <div className="absolute inset-0">
      <p
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[18%] text-center text-[clamp(6rem,min(27vw,36svh),26rem)] leading-none font-extrabold tracking-[-0.04em] text-brand select-none font-stretch-expanded md:top-[12%]"
      >
        RUPA
      </p>
      {/* On touch screens, let vertical swipes scroll the page; only sideways
          swipes turn the product. `!` beats the inline touch-action the 3D
          controls set. */}
      <div className="absolute inset-0 cursor-grab active:cursor-grabbing [&_*]:touch-pan-y!">
        <HeroScene />
      </div>
    </div>
  )
}

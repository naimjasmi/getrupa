'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'

// Three.js only runs in the browser, and it's large, so it loads after the
// page has appeared (see below)
const HeroScene = dynamic(() => import('./HeroScene'), { ssr: false })

// Giant RUPA type with the 3D product standing in front of it.
// Until the 3D is ready, a still image of the same product (same framing:
// full stage height, centred) shows in its place, so the first screen is
// complete straight away, even on slow phones.
export function HeroStage() {
  const [start3d, setStart3d] = useState(false)
  const [ready, setReady] = useState(false)

  // Start loading the 3D once the browser has finished the urgent work
  useEffect(() => {
    if ('requestIdleCallback' in window) {
      const id = requestIdleCallback(() => setStart3d(true), { timeout: 1500 })
      return () => cancelIdleCallback(id)
    }
    const id = setTimeout(() => setStart3d(true), 300)
    return () => clearTimeout(id)
  }, [])

  return (
    <div className="absolute inset-0">
      <p
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[18%] text-center text-[clamp(6rem,min(27vw,36svh),26rem)] leading-none font-extrabold tracking-[-0.04em] text-cream select-none font-stretch-expanded md:top-[12%]"
      >
        RUPA
      </p>
      {/* eslint-disable-next-line @next/next/no-img-element -- sized to the stage's height like the 3D view, which next/image can't do */}
      <img
        src="/showcase/hero-poster.png"
        alt=""
        aria-hidden
        fetchPriority="high"
        className="pointer-events-none absolute top-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2 transition-opacity duration-500"
        style={{ opacity: ready ? 0 : 1 }}
      />
      {/* On touch screens, let vertical swipes scroll the page; only sideways
          swipes turn the product. `!` beats the inline touch-action the 3D
          controls set. */}
      <div className="absolute inset-0 cursor-grab active:cursor-grabbing [&_*]:touch-pan-y!">
        {start3d && <HeroScene onReady={() => setReady(true)} />}
      </div>
    </div>
  )
}

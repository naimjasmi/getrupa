'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { ArrowDown } from 'lucide-react'
import { useT } from '@/lib/i18n'

// How far (after the rubber-band pull) the page must stretch to refresh,
// and the most it ever stretches
const THRESHOLD = 90
const MAX_PULL = 150
// Gives the springy overshoot when the page settles back
const SPRING = 'transform 520ms cubic-bezier(0.34, 1.56, 0.64, 1)'
const RING = 2 * Math.PI * 15 // circumference of the progress ring (r = 15)
const INDICATOR_HEIGHT = 62 // ring and label, stacked

// The further you pull, the less the page follows, like stretching rubber
const rubberBand = (raw: number) => MAX_PULL * (1 - Math.exp(-raw / MAX_PULL))

// Pull down at the very top of the page to reload it: by finger on touch
// screens, or by two-finger scrolling up on a trackpad. The page stretches
// down, a ring fills, and letting go past the threshold reloads; letting go
// earlier springs the page back.
export function PullToRefresh({ children }: { children: ReactNode }) {
  const t = useT()
  const page = useRef<HTMLDivElement>(null)
  const indicator = useRef<HTMLDivElement>(null)
  const ring = useRef<SVGCircleElement>(null)
  const arrow = useRef<SVGSVGElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let pull = 0 // current stretch, after the rubber band
    let raw = 0 // how far the finger or trackpad has actually pulled
    let touchStartY: number | null = null
    let refreshing = false
    let wheelIdle: ReturnType<typeof setTimeout> | undefined
    let lastWheel = 0
    let wheelPulling = false

    // The browser's own pull-to-refresh would fight this one
    const html = document.documentElement
    const previousOverscroll = html.style.overscrollBehaviorY
    html.style.overscrollBehaviorY = 'none'

    const draw = (animate: boolean) => {
      const progress = Math.min(pull / THRESHOLD, 1)
      const ready = pull >= THRESHOLD
      if (page.current) {
        page.current.style.transition = animate ? SPRING : 'none'
        page.current.style.transform = reduceMotion || pull === 0 ? '' : `translateY(${pull}px)`
      }
      if (indicator.current) {
        indicator.current.style.transition = animate ? 'opacity 200ms, transform 520ms cubic-bezier(0.34, 1.56, 0.64, 1)' : 'none'
        indicator.current.style.opacity = pull > 4 || refreshing ? '1' : '0'
        // Rides just above the top of the page, in the gap that opens up,
        // so it never covers the header
        indicator.current.style.transform = `translate(-50%, ${pull - INDICATOR_HEIGHT - 6}px)`
      }
      if (ring.current) ring.current.style.strokeDashoffset = String(RING * (1 - progress))
      if (arrow.current) {
        arrow.current.style.transform = refreshing ? '' : `rotate(${ready ? 180 : 0}deg)`
        arrow.current.classList.toggle('animate-spin', refreshing)
      }
      if (label.current) label.current.textContent = refreshing ? t.refreshing : ready ? t.releaseToRefresh : t.pullToRefresh
    }

    const setPull = (nextRaw: number) => {
      raw = Math.max(0, nextRaw)
      pull = rubberBand(raw)
      draw(false)
    }

    const release = () => {
      if (refreshing) return
      if (pull >= THRESHOLD) {
        refreshing = true
        pull = THRESHOLD // hold the page there, with the indicator showing, while reloading
        draw(true)
        setTimeout(() => window.location.reload(), 450)
      } else {
        pull = 0
        raw = 0
        draw(true) // springs back
      }
    }

    // Touch: only a pull that starts at the very top counts
    const onTouchStart = (e: TouchEvent) => {
      touchStartY = window.scrollY <= 0 && !refreshing ? e.touches[0].clientY : null
    }
    const onTouchMove = (e: TouchEvent) => {
      if (touchStartY === null) return
      const distance = e.touches[0].clientY - touchStartY
      if (distance <= 0 && pull === 0) {
        touchStartY = null // scrolling down the page as usual
        return
      }
      e.preventDefault() // stop the page scrolling or bouncing while pulling
      setPull(distance)
    }
    const onTouchEnd = () => {
      if (touchStartY === null) return
      touchStartY = null
      release()
    }

    // Trackpad: scrolling up while already at the top. Only a gesture that
    // starts at the top counts, so coasting up into the top never reloads.
    const onWheel = (e: WheelEvent) => {
      const now = performance.now()
      const newGesture = now - lastWheel > 220
      lastWheel = now
      if (refreshing) return
      if (newGesture) wheelPulling = window.scrollY <= 0 && e.deltaY < 0
      if (!wheelPulling) return
      setPull(raw - e.deltaY * 0.6)
      clearTimeout(wheelIdle)
      wheelIdle = setTimeout(release, 180) // fingers lifted
    }

    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('touchend', onTouchEnd)
    window.addEventListener('touchcancel', onTouchEnd)
    window.addEventListener('wheel', onWheel, { passive: true })
    draw(false)

    return () => {
      html.style.overscrollBehaviorY = previousOverscroll
      clearTimeout(wheelIdle)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('touchcancel', onTouchEnd)
      window.removeEventListener('wheel', onWheel)
    }
  }, [t])

  // The dark wrapper stays put while the page inside it is pulled down, so
  // the gap that opens at the top is the page's own night colour
  return (
    <div className="bg-night">
      <div
        ref={indicator}
        aria-hidden
        className="pointer-events-none fixed top-0 left-1/2 z-50 flex flex-col items-center gap-1.5 opacity-0"
      >
        <span className="relative flex size-10 items-center justify-center rounded-full border border-fog/15 bg-night/90 text-cream shadow-lg backdrop-blur">
          <svg viewBox="0 0 36 36" className="absolute inset-0 size-10 -rotate-90">
            <circle
              ref={ring}
              cx="18"
              cy="18"
              r="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray={RING}
              strokeDashoffset={RING}
            />
          </svg>
          <ArrowDown ref={arrow} className="size-4 transition-transform duration-200" />
        </span>
        <span ref={label} className="text-xs text-fog/70" />
      </div>
      <div ref={page}>{children}</div>
    </div>
  )
}

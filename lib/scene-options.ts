import type { CSSProperties } from 'react'

// Lighting and background choices. Like products.ts, this is config: add or
// change options here without touching the 3D code.

// Studio is built from neutral softboxes in code (file: null), so it never
// tints the product. The others are HDR photos of real places, in
// public/hdri/ (CC0, from Poly Haven).
const presets = {
  studio: { name: 'Studio', file: null },
  indoor: { name: 'Soft indoor', file: '/hdri/lebombo_1k.hdr' },
  outdoor: { name: 'Outdoor', file: '/hdri/rooitou_park_1k.hdr' },
}

export type LightingId = keyof typeof presets
export const lightingPresets: Record<LightingId, { name: string; file: string | null }> = presets

export type Background =
  | { type: 'solid'; color: string }
  | { type: 'gradient'; from: string; to: string } // top to bottom
  | { type: 'transparent' }
  // The user's own photo (a blob: URL; the file is kept in IndexedDB). An
  // empty url means it's still being restored.
  | { type: 'photo'; url: string }

export const solidBackgrounds = [
  { name: 'Studio blue-grey', color: '#dde3ea' },
  { name: 'White', color: '#ffffff' },
  { name: 'Warm grey', color: '#e7e2dc' },
  { name: 'Blush', color: '#f1dfdc' },
  { name: 'Pale sage', color: '#dfe6da' },
  { name: 'Charcoal', color: '#2a2d33' },
]

export const gradientBackgrounds = [
  { name: 'Studio', from: '#eef1f5', to: '#c9d2dc' },
  { name: 'Peach', from: '#fbe8dc', to: '#efc6b0' },
  { name: 'Mint', from: '#e6f2ec', to: '#bcd9ca' },
  { name: 'Night', from: '#3a4150', to: '#15181e' },
]

export const gradientCss = (from: string, to: string) => `linear-gradient(to bottom, ${from}, ${to})`

// How the editor shows the background behind the 3D view. Transparent shows
// a checkerboard, the usual sign for "no background".
export function backgroundStyle(bg: Background): CSSProperties {
  if (bg.type === 'solid') return { background: bg.color }
  if (bg.type === 'gradient') return { background: gradientCss(bg.from, bg.to) }
  if (bg.type === 'photo') return { background: bg.url ? `center / cover no-repeat url(${bg.url})` : '#dde3ea' }
  return { background: 'repeating-conic-gradient(#e5e7eb 0 25%, #ffffff 0 50%) 0 0 / 20px 20px' }
}

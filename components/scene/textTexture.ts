import { useEffect, useState } from 'react'
import * as THREE from 'three'
import type { TextFont } from '@/lib/store'

// The fonts text can be printed in. 'bold' is the app's own font (Archivo),
// read from the page; the others are fonts most devices have.
const FONTS: Record<TextFont, { weight: number; family: () => string }> = {
  bold: { weight: 800, family: () => getComputedStyle(document.body).fontFamily },
  serif: { weight: 700, family: () => 'Georgia, "Times New Roman", serif' },
  typewriter: { weight: 700, family: () => '"Courier New", Courier, monospace' },
}

export const FONT_NAMES: Record<TextFont, string> = { bold: 'Bold', serif: 'Serif', typewriter: 'Typewriter' }

// Draws a line of text onto a transparent canvas and turns it into a
// texture that can be printed on the product like a logo. null while the
// font loads, or when there's no text.
export function useTextTexture(content: string, font: TextFont, color: string) {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null)

  useEffect(() => {
    const text = content.trim()
    if (!text) return
    let cancelled = false
    let made: THREE.CanvasTexture | null = null
    const { weight, family } = FONTS[font]
    const css = `${weight} 160px ${family()}`

    // Wait for the font, so the first draw doesn't use a fallback
    document.fonts.load(css).finally(() => {
      if (cancelled) return
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      ctx.font = css
      const padding = 24
      canvas.width = Math.ceil(ctx.measureText(text).width) + padding * 2
      canvas.height = 210
      // Resizing the canvas resets its settings
      ctx.font = css
      ctx.fillStyle = color
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 6)
      made = new THREE.CanvasTexture(canvas)
      made.colorSpace = THREE.SRGBColorSpace
      made.anisotropy = 4
      setTexture(made)
    })

    return () => {
      cancelled = true
      made?.dispose()
    }
  }, [content, font, color])

  // No text: nothing to print (the last texture is ignored, not shown)
  return content.trim() ? texture : null
}

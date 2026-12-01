'use client'

import { useRef } from 'react'
import { ImageUp } from 'lucide-react'
import { ColorPicker } from '@/components/sidebar/ColorPicker'
import { products, type ProductId } from '@/lib/products'
import { useEditorStore } from '@/lib/store'
import { cn } from '@/lib/utils'

const ACCEPTED = ['image/png', 'image/jpeg', 'image/webp']

// Try Rupa without leaving the landing page: switch product, change colour,
// drop in your own logo. Everything is kept for the editor.
export function HeroControls() {
  const productId = useEditorStore((s) => s.productId)
  const setProductId = useEditorStore((s) => s.setProductId)
  const hasLogo = useEditorStore((s) => s.logoUrl !== null)
  const setLogo = useEditorStore((s) => s.setLogo)
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-ink/10 bg-white/80 p-2 backdrop-blur">
      <div role="group" aria-label="Product" className="flex rounded-xl bg-ink/5 p-1">
        {(Object.keys(products) as ProductId[]).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === productId}
            onClick={() => setProductId(id)}
            className={cn(
              'h-8 rounded-lg px-3 text-sm font-medium text-ink/70 transition-colors hover:text-ink',
              id === productId && 'bg-white text-ink shadow-sm',
            )}
          >
            {products[id].name}
          </button>
        ))}
      </div>

      <div className="px-1">
        <ColorPicker />
      </div>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="inline-flex h-10 items-center gap-2 rounded-xl border border-ink/15 bg-white px-3 text-sm font-medium transition-colors hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <ImageUp className="size-4 text-ink/60" aria-hidden />
        {hasLogo ? 'Change logo' : 'Try your logo'}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED.join(',')}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file && ACCEPTED.includes(file.type)) setLogo(file)
          e.target.value = ''
        }}
      />
    </div>
  )
}

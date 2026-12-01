'use client'

import { useRef } from 'react'
import { ImageUp } from 'lucide-react'
import { ColorPicker } from '@/components/sidebar/ColorPicker'
import { productIds, products, type Product } from '@/lib/products'
import { useT } from '@/lib/i18n'
import { useEditorStore } from '@/lib/store'
import { cn } from '@/lib/utils'

const ACCEPTED = ['image/png', 'image/jpeg', 'image/webp']

// Try Rupa without leaving the landing page: switch product, change colour,
// drop in your own logo. Everything is kept for the editor.
export function HeroControls() {
  const productId = useEditorStore((s) => s.productId)
  const variantId = useEditorStore((s) => s.variantId)
  const setProductId = useEditorStore((s) => s.setProductId)
  const setVariantId = useEditorStore((s) => s.setVariantId)
  // The user's own model (from the editor) has no sizes
  const product: Product | null = productId === 'custom' ? null : products[productId]
  const variants = product ? Object.entries(product.variants) : []
  const hasLogo = useEditorStore((s) => s.logoUrl !== null)
  const setLogo = useEditorStore((s) => s.setLogo)
  const inputRef = useRef<HTMLInputElement>(null)
  const t = useT()

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-fog/10 bg-night/70 p-2 text-fog backdrop-blur">
      <div role="group" aria-label="Product" className="flex rounded-xl bg-fog/5 p-1">
        {productIds.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === productId}
            onClick={() => setProductId(id)}
            className={cn(
              'h-8 rounded-lg px-3 text-sm font-medium text-fog/70 transition-colors hover:text-fog',
              id === productId && 'bg-fog text-night hover:text-night',
            )}
          >
            {t.products[id]}
          </button>
        ))}
      </div>

      {variants.length > 1 && (
        <div role="group" aria-label={t.sizeOf(product ? t.products[productId] : '')} className="flex gap-1">
          {variants.map(([id, variant]) => (
            <button
              key={id}
              type="button"
              title={t.variants[id] ?? variant.name}
              aria-pressed={id === variantId}
              onClick={() => setVariantId(id)}
              className={cn(
                'h-8 rounded-lg px-2.5 text-sm text-fog/70 tabular-nums transition-colors hover:text-fog',
                id === variantId && 'bg-fog/15 text-fog',
              )}
            >
              {variant.shortName}
            </button>
          ))}
        </div>
      )}

      <div className="px-1">
        <ColorPicker />
      </div>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="inline-flex h-10 items-center gap-2 rounded-xl border border-fog/15 bg-fog/5 px-3 text-sm font-medium transition-colors hover:bg-fog/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream"
      >
        <ImageUp className="size-4 text-fog/60" aria-hidden />
        {hasLogo ? t.changeLogo : t.tryYourLogo}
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

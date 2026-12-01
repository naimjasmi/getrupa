'use client'

import { useRef, useState } from 'react'
import { Box } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { productIds, products, type Product } from '@/lib/products'
import { useT } from '@/lib/i18n'
import { useEditorStore } from '@/lib/store'

// Biggest model file we accept; larger ones are slow to open on phones
const MAX_MODEL_MB = 50

// Product buttons, a size picker for products that come in several, and
// "Your 3D model" for uploading your own .glb
export function ProductPicker() {
  const productId = useEditorStore((s) => s.productId)
  const variantId = useEditorStore((s) => s.variantId)
  const hasCustomModel = useEditorStore((s) => s.customModel !== null)
  const setProductId = useEditorStore((s) => s.setProductId)
  const setVariantId = useEditorStore((s) => s.setVariantId)
  const setCustomModel = useEditorStore((s) => s.setCustomModel)
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)
  const t = useT()

  const product: Product | null = productId === 'custom' ? null : products[productId]
  const variants = product ? Object.entries(product.variants) : []

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2 md:flex-col">
        {productIds.map((id) => (
          <Button
            key={id}
            variant={id === productId ? 'default' : 'outline'}
            aria-pressed={id === productId}
            onClick={() => setProductId(id)}
          >
            {t.products[id]}
          </Button>
        ))}
        <Button
          variant={productId === 'custom' ? 'default' : 'outline'}
          aria-pressed={productId === 'custom'}
          // Pick a file the first time; after that, switch back to it
          onClick={() => (hasCustomModel ? setProductId('custom') : inputRef.current?.click())}
        >
          <Box aria-hidden />
          {t.yourModel3d}
        </Button>
      </div>

      <input
        ref={inputRef}
        id="custom-model-input"
        type="file"
        accept=".glb,model/gltf-binary"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = '' // lets the same file be picked again
          if (!file) return
          if (!file.name.toLowerCase().endsWith('.glb')) {
            setError(t.modelNotGlb)
            return
          }
          if (file.size > MAX_MODEL_MB * 1024 * 1024) {
            setError(t.modelTooBig(MAX_MODEL_MB))
            return
          }
          setError(null)
          setCustomModel(file)
        }}
      />
      {error && <p className="text-xs text-red-700">{error}</p>}

      {variants.length > 1 && (
        <div role="group" aria-label={t.sizeOf(t.products[productId])} className="grid grid-cols-2 gap-1.5">
          {variants.map(([id, variant]) => (
            <Button
              key={id}
              size="sm"
              variant={id === variantId ? 'secondary' : 'ghost'}
              aria-pressed={id === variantId}
              className="justify-start"
              onClick={() => setVariantId(id)}
            >
              {t.variants[id] ?? variant.name}
            </Button>
          ))}
        </div>
      )}
    </div>
  )
}

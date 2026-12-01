'use client'

import { Button } from '@/components/ui/button'
import { productIds, products, type Product } from '@/lib/products'
import { useEditorStore } from '@/lib/store'

// Product buttons, plus a size picker for products that come in several
export function ProductPicker() {
  const productId = useEditorStore((s) => s.productId)
  const variantId = useEditorStore((s) => s.variantId)
  const setProductId = useEditorStore((s) => s.setProductId)
  const setVariantId = useEditorStore((s) => s.setVariantId)
  const product: Product = products[productId]
  const variants = Object.entries(product.variants)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2 md:flex-col">
        {productIds.map((id) => (
          <Button
            key={id}
            variant={id === productId ? 'default' : 'outline'}
            aria-pressed={id === productId}
            onClick={() => setProductId(id)}
          >
            {products[id].name}
          </Button>
        ))}
      </div>

      {variants.length > 1 && (
        <div role="group" aria-label={`${product.name} size`} className="grid grid-cols-2 gap-1.5">
          {variants.map(([id, variant]) => (
            <Button
              key={id}
              size="sm"
              variant={id === variantId ? 'secondary' : 'ghost'}
              aria-pressed={id === variantId}
              className="justify-start"
              onClick={() => setVariantId(id)}
            >
              {variant.name}
            </Button>
          ))}
        </div>
      )}
    </div>
  )
}

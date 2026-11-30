'use client'

import { Scene } from '@/components/scene/Scene'
import { Button } from '@/components/ui/button'
import { products, type ProductId } from '@/lib/products'
import { useEditorStore } from '@/lib/store'

export default function EditorPage() {
  const productId = useEditorStore((s) => s.productId)
  const setProductId = useEditorStore((s) => s.setProductId)

  return (
    <main className="flex h-dvh flex-col md:flex-row">
      <aside className="flex gap-2 border-b p-4 md:w-64 md:flex-col md:border-r md:border-b-0">
        {(Object.keys(products) as ProductId[]).map((id) => (
          <Button
            key={id}
            variant={id === productId ? 'default' : 'outline'}
            onClick={() => setProductId(id)}
          >
            {products[id].name}
          </Button>
        ))}
      </aside>

      <section className="relative flex-1 bg-neutral-100">
        <Scene />
      </section>
    </main>
  )
}

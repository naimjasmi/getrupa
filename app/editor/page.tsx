'use client'

import Link from 'next/link'
import { Scene } from '@/components/scene/Scene'
import { ColorPicker } from '@/components/sidebar/ColorPicker'
import { ExportButton } from '@/components/sidebar/ExportButton'
import { LogoUpload } from '@/components/sidebar/LogoUpload'
import { Button } from '@/components/ui/button'
import { products, type ProductId } from '@/lib/products'
import { useEditorStore } from '@/lib/store'

export default function EditorPage() {
  const productId = useEditorStore((s) => s.productId)
  const setProductId = useEditorStore((s) => s.setProductId)
  const background = useEditorStore((s) => s.background)

  return (
    <main className="flex h-dvh flex-col md:flex-row">
      <aside className="flex flex-col gap-6 border-b p-4 md:w-64 md:border-r md:border-b-0">
        <Link href="/" className="self-start text-lg font-bold tracking-tight font-stretch-semi-expanded">
          Rupa
        </Link>

        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-medium text-neutral-600">Product</h2>
          <div className="flex gap-2 md:flex-col">
            {(Object.keys(products) as ProductId[]).map((id) => (
              <Button
                key={id}
                variant={id === productId ? 'default' : 'outline'}
                onClick={() => setProductId(id)}
              >
                {products[id].name}
              </Button>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-medium text-neutral-600">Logo</h2>
          <LogoUpload />
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-medium text-neutral-600">Colour</h2>
          <ColorPicker />
        </section>

        <section className="md:mt-auto">
          <ExportButton />
        </section>
      </aside>

      {/* Same background as the exported image, so what you see is what you get */}
      <section className="relative flex-1" style={{ backgroundColor: background }}>
        <Scene />
      </section>
    </main>
  )
}

'use client'

import { Suspense, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, OrbitControls } from '@react-three/drei'
import type { ProductId } from '@/lib/products'
import { useEditorStore } from '@/lib/store'
import { Lighting, setUpRenderer } from '@/components/scene/Lighting'
import { FLOOR_Y, ProductModel } from '@/components/scene/ProductModel'

// What the product wears until the visitor tries their own logo: a badge for
// the tumbler and jersey, a full back-panel print for the phone case (fictional brand)
const SAMPLE_DESIGNS: Record<ProductId, string> = {
  tumbler: '/samples/kopi-pagi.svg',
  phoneCase: '/samples/kopi-pagi-case.svg',
  jersey: '/samples/kopi-pagi.svg',
}

// The big turning product in the landing hero. Shares the editor's store, so
// the product, colour and logo picked here are still there in the editor.
// The canvas is transparent, so the giant RUPA type behind it shows through.
export default function HeroScene() {
  const productId = useEditorStore((s) => s.productId)
  const variantId = useEditorStore((s) => s.variantId)
  const productColor = useEditorStore((s) => s.productColor)
  // Respect the "reduce motion" setting: no auto-rotation, dragging still works
  const [reduceMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.3, 3.9], fov: 35 }}
      onCreated={({ gl }) => setUpRenderer(gl)}
    >
      <OrbitControls
        autoRotate={!reduceMotion}
        autoRotateSpeed={1.2}
        enableZoom={false} // so scrolling the page doesn't zoom the product
        enablePan={false}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={Math.PI / 2}
      />
      <Suspense fallback={null}>
        <Lighting preset="studio" />
        <ProductModel
          key={`${productId}-${variantId}`}
          productId={productId}
          variantId={variantId}
          color={productColor}
          sampleLogoUrl={SAMPLE_DESIGNS[productId]}
        />
      </Suspense>
      <ContactShadows position={[0, FLOOR_Y, 0]} opacity={0.35} scale={4} blur={2.5} far={1.5} />
    </Canvas>
  )
}

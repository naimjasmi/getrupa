'use client'

import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, Environment, OrbitControls, PerspectiveCamera } from '@react-three/drei'
import { products } from '@/lib/products'
import { useEditorStore } from '@/lib/store'
import { ExportHandle } from './ExportHandle'
import { ProductModel } from './ProductModel'

export function Scene() {
  const productId = useEditorStore((s) => s.productId)
  const productColor = useEditorStore((s) => s.productColor)
  const product = products[productId]

  return (
    <Canvas shadows dpr={[1, 2]} gl={{ preserveDrawingBuffer: true }}>
      {/* `key` remounts the camera and controls when the product changes,
          so each product starts from its own camera position. */}
      <PerspectiveCamera key={`cam-${productId}`} makeDefault position={product.camera} fov={45} />
      <OrbitControls
        key={`ctl-${productId}`}
        makeDefault
        enablePan={false}
        minDistance={1.5}
        maxDistance={5}
      />

      <Suspense fallback={null}>
        {/* Studio lighting from an HDR image; this is most of the realism. */}
        <Environment preset="studio" />
        {/* `key` gives each product a fresh model (and fresh print-area lookup) */}
        <ProductModel key={productId} productId={productId} color={productColor} />
      </Suspense>

      <ContactShadows position={[0, -0.8, 0]} opacity={0.4} scale={4} blur={2.5} far={1.5} />
      <ExportHandle />
    </Canvas>
  )
}

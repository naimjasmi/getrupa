'use client'

import { Suspense, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, OrbitControls, PerspectiveCamera } from '@react-three/drei'
import { products } from '@/lib/products'
import { lightingPresets } from '@/lib/scene-options'
import { useEditorStore } from '@/lib/store'
import { ExportHandle } from './ExportHandle'
import { ProductModel } from './ProductModel'

export function Scene() {
  const productId = useEditorStore((s) => s.productId)
  const productColor = useEditorStore((s) => s.productColor)
  const viewResetCount = useEditorStore((s) => s.viewResetCount)
  const lighting = useEditorStore((s) => s.lighting)
  const product = products[productId]
  // Changing the key remounts the camera and controls, which puts them back
  // at the product's starting position (on product change or "Reset view").
  const viewKey = `${productId}-${viewResetCount}`

  return (
    <Canvas shadows dpr={[1, 2]} gl={{ preserveDrawingBuffer: true }}>
      <PerspectiveCamera key={`cam-${viewKey}`} makeDefault position={product.camera} fov={45} />
      <OrbitControls
        key={`ctl-${viewKey}`}
        makeDefault
        enablePan={false}
        minDistance={1.5}
        maxDistance={5}
        // Keep the camera between slightly above and level with the product,
        // so it can't flip underneath
        minPolarAngle={Math.PI / 5}
        maxPolarAngle={Math.PI / 2}
      />

      <Suspense fallback={null}>
        {/* Lighting from an HDR photo; this is most of the realism.
            While a new preset downloads, keep showing Studio lighting so the
            product doesn't disappear. */}
        <Suspense fallback={<Environment files={lightingPresets.studio.file} />}>
          <Environment files={lightingPresets[lighting].file} />
        </Suspense>
        <Turntable>
          {/* `key` gives each product a fresh model (and fresh print-area lookup) */}
          <ProductModel key={productId} productId={productId} color={productColor} />
        </Turntable>
      </Suspense>

      <ContactShadows position={[0, -0.8, 0]} opacity={0.4} scale={4} blur={2.5} far={1.5} />
      <ExportHandle />
    </Canvas>
  )
}

// Turns the product to `productTurn` degrees, easing smoothly towards it
function Turntable({ children }: { children: ReactNode }) {
  const turn = useEditorStore((s) => s.productTurn)
  const ref = useRef<THREE.Group>(null)

  useFrame((_, delta) => {
    if (!ref.current) return
    const target = THREE.MathUtils.degToRad(turn)
    ref.current.rotation.y = THREE.MathUtils.damp(ref.current.rotation.y, target, 8, delta)
  })

  return <group ref={ref}>{children}</group>
}

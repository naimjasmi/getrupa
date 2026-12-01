'use client'

import { Suspense, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, OrbitControls, PerspectiveCamera } from '@react-three/drei'
import { products } from '@/lib/products'
import { useEditorStore } from '@/lib/store'
import { ExportHandle } from './ExportHandle'
import { Lighting, setUpRenderer } from './Lighting'
import { FLOOR_Y, ProductModel } from './ProductModel'

export function Scene() {
  const productId = useEditorStore((s) => s.productId)
  const variantId = useEditorStore((s) => s.variantId)
  const productColor = useEditorStore((s) => s.productColor)
  const viewResetCount = useEditorStore((s) => s.viewResetCount)
  const lighting = useEditorStore((s) => s.lighting)
  const product = products[productId]
  // Changing the key remounts the camera and controls, which puts them back
  // at the product's starting position (on product change or "Reset view").
  const viewKey = `${productId}-${variantId}-${viewResetCount}`

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      gl={{ preserveDrawingBuffer: true }}
      onCreated={({ gl }) => setUpRenderer(gl)}
    >
      <PerspectiveCamera key={`cam-${viewKey}`} makeDefault position={product.camera} fov={45} />
      <OrbitControls
        key={`ctl-${viewKey}`}
        makeDefault
        enablePan={false}
        minDistance={1.5}
        maxDistance={5}
        // Tilt from almost straight above (0) to a little below level
        // (PI / 2 is level). Not all the way under, so it can't flip over.
        minPolarAngle={0.15}
        maxPolarAngle={Math.PI * 0.62}
      />

      <Suspense fallback={null}>
        {/* While a new lighting preset downloads, keep showing Studio
            lighting so the product doesn't disappear. */}
        <Suspense fallback={<Lighting preset="studio" />}>
          <Lighting preset={lighting} />
        </Suspense>
        <Turntable>
          {/* `key` gives each product a fresh model (and fresh print-area lookup) */}
          <ProductModel
            key={`${productId}-${variantId}`}
            productId={productId}
            variantId={variantId}
            color={productColor}
          />
        </Turntable>
      </Suspense>

      <ContactShadows position={[0, FLOOR_Y, 0]} opacity={0.4} scale={4} blur={2.5} far={1.5} />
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
